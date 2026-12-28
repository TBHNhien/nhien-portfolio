import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, HandGrabbing, MouseScroll } from '@phosphor-icons/react';
import { BOOK_CHAPTERS, TOTAL_LEAVES, TOTAL_SPREADS } from '../data/bookChapters';
import { Lang, PROFILE } from '../data/portfolioData';
import { SpreadPair } from './BookSpreads';
import { CurvedTurningLeaf } from './CurvedTurningLeaf';
import { TactileButton } from './TactileButton';

interface BookStageProps {
  lang: Lang;
  spreads: SpreadPair[];
  bookProgress: number; // Continuous -1..7 (-1 = shut on its front cover, 7 = shut on its back)
  activeSpread: number; // Rounded 0..6
  onJumpToSpread: (index: number) => void;
  onDragProgress: (nextBookProgress: number) => void;
}

// Scroll positions round to whole pixels, so a resting page can sit slightly off an integer
const REST_EPSILON = 0.005;
const MAX_FOLD_TILT = 34; // degrees the fold line slants when the page is pulled by a corner

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Renders 4 realistic stepped vintage parchment / espresso physical paper layers
 * fanning gently outward with vertical recession and curved barrel sheen.
 */
function SteppedPaperEdge({
  side,
  thicknessRatio,
  opacity,
}: {
  side: 'left' | 'right';
  thicknessRatio: number; // 0..1
  opacity: number;
}) {
  const isLeft = side === 'left';
  const totalWidth = 5 + thicknessRatio * 15;
  const layers = [
    { insetY: 0, bg: 'var(--paper-edge-1)', weight: 0.28 },
    { insetY: 1.5, bg: 'var(--paper-edge-2)', weight: 0.26 },
    { insetY: 3, bg: 'var(--paper-edge-3)', weight: 0.24 },
    { insetY: 4.5, bg: 'var(--paper-edge-4)', weight: 0.22 },
  ];

  let offset = 0;

  return (
    <div
      aria-hidden="true"
      className="relative shrink-0 select-none transition-[width] duration-200"
      style={{ width: `${totalWidth.toFixed(1)}px`, opacity }}
    >
      {layers.map((layer, idx) => {
        const sliceW = Math.max(1.2, totalWidth * layer.weight);
        const currentOffset = offset;
        offset += sliceW;
        return (
          <div
            key={idx}
            className="paper-fan-sheet"
            style={{
              top: `${layer.insetY}px`,
              bottom: `${layer.insetY}px`,
              width: `${(sliceW + 1.5).toFixed(1)}px`,
              [isLeft ? 'right' : 'left']: `${currentOffset.toFixed(1)}px`,
              backgroundColor: layer.bg,
              zIndex: 4 - idx,
              borderLeft: isLeft ? '1px solid var(--paper-edge-seam)' : undefined,
              borderRight: !isLeft ? '1px solid var(--paper-edge-seam)' : undefined,
              borderTop: '1px solid var(--paper-edge-seam)',
              borderBottom: '1px solid var(--paper-edge-seam)',
              borderRadius: isLeft ? '2px 0 0 2px' : '0 2px 2px 0',
              boxShadow: isLeft
                ? '-1px 0 3px rgba(42, 24, 10, 0.16)'
                : '1px 0 3px rgba(42, 24, 10, 0.16)',
            }}
          />
        );
      })}
      <div
        className="paper-fan-sheen pointer-events-none absolute inset-0 z-10"
        style={{
          borderRadius: isLeft ? '2px 0 0 2px' : '0 2px 2px 0',
        }}
      />
    </div>
  );
}

export function BookStage({
  lang,
  spreads,
  bookProgress,
  activeSpread,
  onJumpToSpread,
  onDragProgress,
}: BookStageProps) {
  const bookCoreRef = useRef<HTMLDivElement | null>(null);
  const [isGrabbing, setIsGrabbing] = useState(false);
  // Natural grab height ratio (0 = top edge, 0.5 = center, 0.88 = bottom corner default like a real hand!)
  const [grabY, setGrabY] = useState(0.94);

  // Page size in px: the curved leaf needs real lengths to slant its fold line
  const [pageSize, setPageSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = bookCoreRef.current;
    if (!el) return;
    const measure = () => setPageSize({ w: el.clientWidth / 2, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hovering a corner curls the real page corner back
  const [hoverCorner, setHoverCorner] = useState<'next' | 'prev' | null>(null);
  const [peek, setPeek] = useState(0); // 0..1
  const peekRef = useRef({ value: 0, leaf: -1, side: 'next' as 'next' | 'prev' });
  useEffect(() => {
    const state = peekRef.current;
    if (hoverCorner) {
      const leaf = hoverCorner === 'next' ? activeSpread : activeSpread - 1;
      if (leaf !== state.leaf) state.value = 0;
      state.leaf = leaf;
      state.side = hoverCorner;
    }
    const target = hoverCorner ? 1 : 0;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const d = (now - last) / 280;
      last = now;
      state.value = target ? Math.min(1, state.value + d) : Math.max(0, state.value - d);
      setPeek(state.value);
      if (state.value !== target) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // activeSpread is read once, when the hover starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoverCorner]);

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startProgress: number;
    currentProgress: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    hasDragged: boolean;
    pageSpan: number;
    cornerHint: 'next' | 'prev' | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startProgress: 0,
    currentProgress: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    hasDragged: false,
    pageSpan: 420,
    cornerHint: null,
  });

  // Sync grabbing-hand cursor globally while mouse button is held down on book
  useEffect(() => {
    document.body.classList.toggle('book-grabbing-active', isGrabbing);
    return () => {
      document.body.classList.remove('book-grabbing-active');
    };
  }, [isGrabbing]);

  // Global pointermove / pointerup listeners for natural flexible corner-drag page turning
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state.active) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 6) {
        state.hasDragged = true;
      }

      const now = performance.now();
      const dt = Math.max(1, now - state.lastTime);
      state.velocityX = (e.clientX - state.lastX) / dt; // px/ms
      state.lastX = e.clientX;
      state.lastTime = now;

      if (!state.hasDragged) return;

      // Drag right-to-left (dx < 0) turns page forward; drag left-to-right (dx > 0) turns back.
      // The hand holds one sheet, so a single drag never turns more than one leaf.
      const restSpread = Math.round(state.startProgress);
      const nextProgress = clamp(
        state.startProgress - dx / state.pageSpan,
        Math.max(-1, restSpread - 1),
        Math.min(TOTAL_LEAVES + 1, restSpread + 1)
      );
      state.currentProgress = nextProgress;
      onDragProgress(nextProgress);
    };

    const finishDrag = () => {
      const state = dragStateRef.current;
      if (!state.active) return;
      state.active = false;
      setIsGrabbing(false);

      // Quick click on curled bottom-right / bottom-left corner without dragging -> natural 1-page turn!
      if (!state.hasDragged) {
        if (state.cornerHint === 'next') {
          setGrabY(0.94);
          onJumpToSpread(Math.min(TOTAL_SPREADS - 1, Math.round(state.startProgress) + 1));
        } else if (state.cornerHint === 'prev') {
          setGrabY(0.94);
          onJumpToSpread(Math.max(0, Math.round(state.startProgress) - 1));
        }
        return;
      }

      const deltaProgress = state.currentProgress - state.startProgress;
      // Pausing before release cancels the flick; an actual flick outranks the distance dragged
      const vx = performance.now() - state.lastTime > 100 ? 0 : state.velocityX;
      const flick = vx < -0.42 ? 1 : vx > 0.42 ? -1 : 0;
      let targetSpread = Math.round(state.currentProgress);

      if (flick > 0 || (flick === 0 && deltaProgress > 0.13)) {
        targetSpread = Math.ceil(state.currentProgress);
      } else if (flick < 0 || (flick === 0 && deltaProgress < -0.13)) {
        targetSpread = Math.floor(state.currentProgress);
      }

      onJumpToSpread(targetSpread);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [onDragProgress, onJumpToSpread]);

  const startGrabSession = (
    e: React.PointerEvent<HTMLElement>,
    cornerHint: 'next' | 'prev' | null
  ) => {
    if (e.button !== 0) return; // Left mouse button only
    e.preventDefault();

    const rect = bookCoreRef.current?.getBoundingClientRect();
    const coreWidth = rect?.width ?? 1000;
    const coreHeight = rect?.height ?? 680;

    // Measure exact vertical grab position (0 = top edge, 1 = bottom corner)
    const computedGrabY =
      cornerHint !== null
        ? 0.94
        : rect
          ? clamp((e.clientY - rect.top) / coreHeight, 0.08, 0.94)
          : 0.94;

    setGrabY(computedGrabY);

    const now = performance.now();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startProgress: bookProgress,
      currentProgress: bookProgress,
      lastX: e.clientX,
      lastTime: now,
      velocityX: 0,
      hasDragged: false,
      pageSpan: Math.max(250, coreWidth * 0.42),
      cornerHint,
    };
    setIsGrabbing(true);
  };

  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    // Allow corner curls to initiate a real bottom-corner drag; keep normal buttons/links clickable!
    if (target?.closest('[data-drag-corner]')) {
      return;
    }
    if (target?.closest('button, a, input, textarea, select, [role="button"]')) {
      return;
    }
    startGrabSession(e, null);
  };

  const triggerProgrammaticJump = (targetSpread: number) => {
    // Programmatic button/tab jumps animate as a natural human bottom-corner hand sweep!
    setGrabY(0.94);
    onJumpToSpread(targetSpread);
  };

  const prevProgressRef = useRef(bookProgress);
  const travelRef = useRef<'forward' | 'backward'>('forward');
  if (Math.abs(bookProgress - prevProgressRef.current) > 0.0002) {
    travelRef.current = bookProgress > prevProgressRef.current ? 'forward' : 'backward';
    prevProgressRef.current = bookProgress;
  }

  // Curl direction is fixed when a leaf lifts off: flipping it mid-turn swaps the whole
  // curve and makes the page tip jump ~100deg in one frame.
  const turnRef = useRef<{ leaf: number; direction: 'forward' | 'backward' } | null>(null);
  const turningLeaf = Math.floor(bookProgress);
  const isResting = Math.abs(bookProgress - Math.round(bookProgress)) <= REST_EPSILON;
  if (isResting) {
    turnRef.current = null;
  } else if (turnRef.current?.leaf !== turningLeaf) {
    turnRef.current = { leaf: turningLeaf, direction: travelRef.current };
  }
  const turnDirection = turnRef.current?.direction ?? 'forward';

  // When scrolling stops mid-turn, finish the turn the way the user was going
  useEffect(() => {
    if (isGrabbing || isResting || window.innerWidth < 1024) return;
    const timer = window.setTimeout(() => {
      const nearest = Math.round(bookProgress);
      const target =
        Math.abs(bookProgress - nearest) < 0.05
          ? nearest
          : travelRef.current === 'forward'
            ? Math.ceil(bookProgress)
            : Math.floor(bookProgress);
      onJumpToSpread(target);
    }, 160);
    return () => window.clearTimeout(timer);
  }, [bookProgress, isGrabbing, isResting, onJumpToSpread]);

  // Stack thickness follows whole pages: resizing it every frame relaid out and repainted the whole book
  const leftRatio = activeSpread / TOTAL_LEAVES;
  const rightRatio = 1 - leftRatio;

  // Covers are rigid boards hinged on the spine. Snapped at rest so pixel rounding never leaves one ajar.
  const restIndex = Math.round(bookProgress);
  const coverFront = bookProgress > -REST_EPSILON ? 1 : clamp(bookProgress + 1, 0, 1); // 1 = open
  const coverBack =
    bookProgress < TOTAL_LEAVES + REST_EPSILON ? 0 : clamp(bookProgress - TOTAL_LEAVES, 0, 1); // 1 = shut
  const closedSide = coverBack - (1 - coverFront); // -1 shut showing the front, +1 shut showing the back
  // Spine trim and page edges rest on the opened board, so they only show once a cover has all but landed
  const landed = (open: number) => clamp((open - 0.9) / 0.1, 0, 1);
  const spineTrim = landed(1 - Math.abs(closedSide));
  const isShut = restIndex < 0 || restIndex > TOTAL_LEAVES;
  // With every leaf on one side, the spine sits 7.5px off the case centre (half the difference of the
  // two page-edge stacks). The pages slide back under the cover as it folds, or a sliver would stick out.
  const spineShift = 7.5 * closedSide;

  const renderCover = (side: 'front' | 'back') => {
    const isFront = side === 'front';
    const turn = isFront ? 1 - coverFront : coverBack; // 0 = lying open, 1 = folded shut
    const angle = (isFront ? 180 : -180) * turn;
    const showsOutside = turn > 0.5;
    const shutHere = isFront ? restIndex < 0 : restIndex > TOTAL_LEAVES;
    return (
      <div
        onPointerDown={(e) => startGrabSession(e, shutHere ? (isFront ? 'next' : 'prev') : null)}
        title={
          shutHere
            ? lang === 'vi'
              ? 'Bấm hoặc kéo bìa để mở sách'
              : 'Click or drag the cover to open the book'
            : undefined
        }
        className={`book-hardcover !absolute inset-y-0 w-1/2 overflow-hidden ${
          isFront ? 'left-0 rounded-l-[12px]' : 'right-0 rounded-r-[12px]'
        } ${shutHere ? 'cursor-pointer' : ''}`}
        style={{
          zIndex: turn > 0 ? 30 : 0,
          transformOrigin: `${isFront ? 'right' : 'left'} 48%`,
          transform: turn > 0 ? `perspective(2600px) rotateY(${angle.toFixed(2)}deg)` : undefined,
        }}
      >
        {/* Embossed antique gold inner endpaper perimeter on the hardcover board */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[4px] border border-amber-200/20 dark:border-amber-300/15 ${
            isFront ? 'rounded-l-[9px] border-r-0' : 'rounded-r-[9px] border-l-0'
          }`}
        />

        {/* Inside of the board: the page pasted on it travels with the cover */}
        {turn > 0 && !showsOutside && (
          <div
            inert
            className="pointer-events-none absolute inset-y-[11px] overflow-hidden xl:inset-y-[13px]"
            style={{ width: pageSize.w, [isFront ? 'right' : 'left']: 7.5 * (1 - turn) }}
          >
            {isFront ? spreads[0].left : spreads[TOTAL_SPREADS - 1].right}
          </div>
        )}

        {/* Outside of the board, un-mirrored because the board is seen from behind */}
        {showsOutside && (
          <div
            className="book-print absolute inset-0 flex flex-col items-center justify-between px-10 py-14 text-center text-[#E9CF94]"
            style={{ transform: 'scaleX(-1)' }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-5 rounded-[3px] border border-[#D9B46A]/55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-7 rounded-[2px] border border-[#D9B46A]/25"
            />
            {isFront ? (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#D9B46A]/85">
                  Portfolio
                </p>
                <div>
                  <h2 className="font-serif text-[40px] font-semibold leading-[1.08] tracking-tight xl:text-[48px]">
                    {PROFILE.fullName[lang]}
                  </h2>
                  <div aria-hidden="true" className="mx-auto my-5 h-px w-16 bg-[#D9B46A]/70" />
                  <p className="mx-auto max-w-[26ch] text-[13px] italic leading-relaxed text-[#E9CF94]/85">
                    {PROFILE.role[lang]}
                  </p>
                </div>
                <p className="text-[11px] tracking-[0.2em] text-[#D9B46A]/75">Engineering Monograph · 2026</p>
              </>
            ) : (
              <>
                <span />
                <p className="font-serif text-[30px] font-semibold tracking-[0.08em] text-[#D9B46A]/80">HN</p>
                <p className="text-[11px] tracking-[0.2em] text-[#D9B46A]/65">{PROFILE.fullName[lang]}</p>
              </>
            )}
          </div>
        )}

        {/* The board catches less lamp light the steeper it stands */}
        {turn > 0 && turn < 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: 0.34 * Math.sin(Math.PI * turn) }}
          />
        )}
      </div>
    );
  };

  // Bias (-1 = top corner pulled, +1 = bottom corner pulled)
  const cornerBiasY = (grabY - 0.5) * 2;
  const foldTilt = MAX_FOLD_TILT * cornerBiasY;

  // Grabbing or turning uncurls the corner; the next pointer move over a resting corner re-arms it
  useEffect(() => {
    if (!isResting || isGrabbing) setHoverCorner(null);
  }, [isResting, isGrabbing]);
  const armPeek = (side: 'next' | 'prev') => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setGrabY(0.94);
    setHoverCorner(side);
  };
  const peekCurl = peek * peek * (3 - 2 * peek);

  // Building a curved leaf means laying out dozens of page copies, which stalls the first frame
  // of a turn. So while the book rests, the two leaves that can turn next are built ahead, hidden.
  const [warmSpread, setWarmSpread] = useState<number | null>(null);
  useEffect(() => {
    if (!isResting || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setWarmSpread(activeSpread), 300);
    return () => window.clearTimeout(timer);
  }, [isResting, activeSpread]);

  return (
    <section
      aria-label={lang === 'vi' ? 'Cuốn sách Portfolio 3D tương tác' : 'Interactive 3D Portfolio Book'}
      className="relative z-10 hidden lg:block"
      style={{ height: '860vh' }}
    >
      {/* Sticky full-viewport stage keeping the open book centered as user scrolls or drags */}
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-between px-6 pb-4 pt-[72px] xl:px-10">
        {/* Centered 3D Open-Book Assembly + Protruding Bookmark Ribbons */}
        <div className="book-scene relative my-auto flex w-full max-w-[1260px] items-center justify-center pr-28 xl:pr-32">
          {/* Sculpted gull-wing ambient shadow resting on the desk beneath the book */}
          <div
            aria-hidden="true"
            className="book-desk-shadow pointer-events-none absolute -bottom-5 left-4 right-32 h-12 rounded-full blur-xl xl:right-36"
            style={{
              transform: `translateX(${(closedSide * 25).toFixed(2)}%) scaleX(${(1 - Math.abs(closedSide) / 2).toFixed(3)})`,
            }}
          />

          {/* Classic Heirloom Hardcover Outer Case */}
          <div
            className="relative flex w-full items-stretch px-[10px] py-[11px] xl:px-[13px] xl:py-[13px]"
            style={{
              height: 'min(calc(100vh - 154px), 706px)',
              // A shut book is half as wide: slide it so it stays in the middle of the desk
              transform: closedSide ? `translateX(${(closedSide * 25).toFixed(2)}%)` : undefined,
            }}
          >
            {renderCover('front')}
            {renderCover('back')}

            {/* Top & Bottom Curved Vintage Leather Spine Ridge + Authentic Woven Headband (below lifting leaves!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[3px] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
              // Spine trim belongs to the open book: shut, half of it would poke out past the cover
              style={{ opacity: spineTrim }}
            >
              <div className="h-[6px] w-14 rounded-t-full bg-gradient-to-b from-[#2A170E] to-[#4A2C1D] shadow-sm dark:from-[#120A06] dark:to-[#291810]" />
              <div className="book-headband h-[5px] w-9 rounded-t-[2px]" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[3px] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
              style={{ opacity: spineTrim }}
            >
              <div className="book-headband h-[5px] w-9 rounded-b-[2px]" />
              <div className="h-[6px] w-14 rounded-b-full bg-gradient-to-t from-[#24130B] to-[#4A2C1D] shadow-sm dark:from-[#120A06] dark:to-[#291810]" />
            </div>

            {/* Classic Satin Crimson-Burgundy Bookmark Ribbon draping softly below center spine */}
            <div
              aria-hidden="true"
              className="book-satin-ribbon pointer-events-none absolute -bottom-6 left-1/2 z-10 h-8 w-3.5 -translate-x-[35%] transition-transform duration-500"
              style={{
                transform: `translateX(-35%) rotate(${(activeSpread * 0.9 - 2.5).toFixed(1)}deg)`,
                opacity: spineTrim,
              }}
            />

            {/* Left stepped multi-layer vintage parchment paper edge */}
            <SteppedPaperEdge side="left" thicknessRatio={leftRatio} opacity={landed(coverFront)} />

            {/* Inner 2-page 3D Open-Book Core (z-20 sits above headbands so lifting leaves never clip under spine!) */}
            <div
              ref={bookCoreRef}
              onPointerDown={handleBookPointerDown}
              inert={isShut}
              style={{ transform: spineShift ? `translateX(${(-spineShift).toFixed(2)}px)` : undefined }}
              className={`book-core book-grab-surface relative z-20 flex-1 overflow-visible ${
                closedSide === 0 ? 'shadow-[0_0_0_1px_var(--paper-edge-seam)]' : ''
              } ${isGrabbing ? 'cursor-grabbing' : ''}`}
            >
              {/* BASE LEFT PAGE (Spread 0 Left — Heirloom Leather Frontispiece Plate) */}
              <div
                className="absolute inset-y-0 left-0 w-1/2 overflow-hidden rounded-l-[2px]"
                inert={activeSpread !== 0}
                style={{
                  zIndex: 1,
                  visibility: coverFront < 1 ? 'hidden' : 'visible',
                  pointerEvents: activeSpread === 0 ? 'auto' : 'none',
                }}
              >
                {spreads[0].left}
              </div>

              {/* BASE RIGHT PAGE (Spread 6 Right — Final Colophon & Resume Page) */}
              <div
                className="absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-[2px]"
                inert={activeSpread !== TOTAL_SPREADS - 1}
                style={{
                  zIndex: 1,
                  visibility: coverBack > 0 ? 'hidden' : 'visible',
                  pointerEvents: activeSpread === TOTAL_SPREADS - 1 ? 'auto' : 'none',
                }}
              >
                {spreads[TOTAL_SPREADS - 1].right}
              </div>

              {/* Resting leaves are flat and interactive; a turning leaf is swapped for the bending CurvedTurningLeaf */}
              {Array.from({ length: TOTAL_LEAVES }).map((_, leafIndex) => {
                const rawT = clamp(bookProgress - leafIndex, 0, 1);
                const scrollTurning = rawT > REST_EPSILON && rawT < 1 - REST_EPSILON;
                const peeking = peekCurl > 0 && leafIndex === peekRef.current.leaf;
                const isTurning = scrollTurning || peeking;
                const warm =
                  warmSpread !== null && (leafIndex === warmSpread || leafIndex === warmSpread - 1);
                const curved = (isTurning || warm) && (
                  <CurvedTurningLeaf
                    key="curved"
                    hidden={!isTurning}
                    progress={rawT}
                    peek={peeking ? peekCurl : 0}
                    // A resting leaf lifts off whichever side it lies on
                    direction={scrollTurning ? turnDirection : rawT < 0.5 ? 'forward' : 'backward'}
                    tiltDeg={foldTilt}
                    pageWidth={pageSize.w}
                    pageHeight={pageSize.h}
                    frontPage={spreads[leafIndex].right}
                    backPage={spreads[leafIndex + 1].left}
                  />
                );
                if (isTurning) return <React.Fragment key={leafIndex}>{curved}</React.Fragment>;

                const isUnturned = rawT <= REST_EPSILON;
                const angleY = isUnturned ? 0 : -180;
                const zIndex = isUnturned ? 15 - leafIndex : 8 + leafIndex;
                const frontInteractive = !isGrabbing && activeSpread === leafIndex;
                const backInteractive = !isGrabbing && activeSpread === leafIndex + 1;

                return (
                  <React.Fragment key={leafIndex}>
                  <div
                    key="flat"
                    className="book-leaf"
                    style={{
                      zIndex,
                      transform: `rotateY(${angleY}deg)`,
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      className="book-leaf-face book-leaf-front rounded-r-[2px]"
                      inert={activeSpread !== leafIndex}
                      style={{
                        visibility: isUnturned ? 'visible' : 'hidden',
                        pointerEvents: frontInteractive ? 'auto' : 'none',
                      }}
                    >
                      {spreads[leafIndex].right}
                    </div>

                    <div
                      className="book-leaf-face book-leaf-back rounded-l-[2px]"
                      inert={activeSpread !== leafIndex + 1}
                      style={{
                        visibility: isUnturned ? 'hidden' : 'visible',
                        pointerEvents: backInteractive ? 'auto' : 'none',
                      }}
                    >
                      {spreads[leafIndex + 1].left}
                    </div>
                  </div>
                  {curved}
                  </React.Fragment>
                );
              })}

              {/* Center recessed stitched book-spine crease + thread (z-18/19: ABOVE resting pages 1..15, BELOW turning leaf 40!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-[18] w-[5px] -translate-x-1/2 bg-gradient-to-r from-[#2B180C]/34 via-black/48 to-[#2B180C]/28 dark:from-black/75 dark:via-black/95 dark:to-black/75"
                style={{ opacity: 1 - Math.abs(closedSide) }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 left-1/2 z-[19] w-[1px] -translate-x-1/2"
                style={{
                  opacity: 0.4 * (1 - Math.abs(closedSide)),
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, rgba(255,244,220,0.7) 0px, rgba(255,244,220,0.7) 14px, transparent 14px, transparent 42px)',
                }}
              />

              {/* Interactive Bottom-Left Curled Page Corner (Click OR Hold & Drag right to flip back!) */}
              {!isGrabbing && isResting && !isShut && activeSpread > 0 && (
                <button
                  type="button"
                  data-drag-corner="prev"
                  onPointerDown={(e) => startGrabSession(e, 'prev')}
                  onPointerMove={() => armPeek('prev')}
                  onPointerLeave={() => setHoverCorner(null)}
                  // detail 0 = keyboard / screen reader; mouse clicks are handled on pointerup
                  onClick={(e) => e.detail === 0 && triggerProgrammaticJump(activeSpread - 1)}
                  title={
                    lang === 'vi'
                      ? 'Bấm hoặc nắm kéo góc dưới sang phải để lật về'
                      : 'Click or grab & drag bottom corner right to turn back'
                  }
                  aria-label={lang === 'vi' ? 'Lật về trang trước' : 'Turn to previous spread'}
                  className="corner-curl-prev"
                />
              )}

              {/* Interactive Bottom-Right Curled Page Corner (Click OR Hold & Drag left to turn forward!) */}
              {!isGrabbing && isResting && !isShut && activeSpread < TOTAL_SPREADS - 1 && (
                <button
                  type="button"
                  data-drag-corner="next"
                  onPointerDown={(e) => startGrabSession(e, 'next')}
                  onPointerMove={() => armPeek('next')}
                  onPointerLeave={() => setHoverCorner(null)}
                  onClick={(e) => e.detail === 0 && triggerProgrammaticJump(activeSpread + 1)}
                  title={
                    lang === 'vi'
                      ? 'Bấm hoặc nắm kéo góc dưới sang trái để lật trang'
                      : 'Click or grab & drag bottom corner left to turn page'
                  }
                  aria-label={lang === 'vi' ? 'Lật sang trang tiếp theo' : 'Turn to next spread'}
                  className="corner-curl-next"
                />
              )}
            </div>

            {/* Right stepped multi-layer vintage parchment paper edge */}
            <SteppedPaperEdge side="right" thicknessRatio={rightRatio} opacity={landed(1 - coverBack)} />

            {/* Die-cut Right-Edge Index Bookmark Tabs tucked flush into the book edge */}
            <nav
              aria-label={lang === 'vi' ? 'Thẻ đánh dấu chương sách' : 'Book chapter tabs'}
              // The tabs hang off the fore-edge, which the back cover folds away from
              className="absolute left-[calc(100%-2px)] top-7 z-20 flex flex-col gap-1.5"
              inert={coverBack > 0.5}
              style={{ opacity: 1 - coverBack }}
            >
              {BOOK_CHAPTERS.map((ch) => {
                const isActive = !isShut && activeSpread === ch.spreadIndex;
                return (
                  <button
                    key={ch.spreadIndex}
                    type="button"
                    onClick={() => triggerProgrammaticJump(ch.spreadIndex)}
                    className={`group relative flex w-[122px] cursor-pointer items-center gap-1.5 rounded-r-lg border border-l-0 py-2 pl-3 pr-2.5 text-left font-sans text-[10.5px] font-semibold transition-all duration-200 active:scale-[0.97] ${
                      isActive
                        ? 'translate-x-1 text-white shadow-[4px_4px_12px_-2px_rgba(42,24,10,0.32)]'
                        : 'translate-x-0 bg-[var(--paper-card)] text-[var(--ink-secondary)] shadow-[inset_6px_0_8px_-6px_rgba(42,24,10,0.26),2px_3px_8px_-3px_rgba(42,24,10,0.16)] hover:translate-x-1 hover:text-[var(--ink-primary)]'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: ch.ribbonColor,
                            borderColor: ch.ribbonColor,
                          }
                        : {
                            borderColor: 'var(--paper-border-strong)',
                          }
                    }
                  >
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125 ${
                        isActive ? 'bg-white' : ''
                      }`}
                      style={!isActive ? { backgroundColor: ch.ribbonColor } : undefined}
                    />
                    <span className="truncate whitespace-nowrap">{ch.shortTitle[lang]}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Floating Tactile Book Navigation & Scroll/Drag Guidance Bar */}
        <div className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-full border border-[#5E4226]/16 bg-[#FCF8F0]/88 px-3 py-1.5 shadow-[0_12px_30px_-14px_rgba(42,24,10,0.22)] backdrop-blur-xl transition-colors duration-300 dark:border-[#E5C698]/20 dark:bg-[#14100D]/88">
          <TactileButton
            variant="ghost"
            magnetic={false}
            disabled={restIndex < 0}
            onClick={() => triggerProgrammaticJump(restIndex - 1)}
            className="!rounded-full !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>{lang === 'vi' ? 'Trang trước' : 'Prev'}</span>
          </TactileButton>

          {/* Center Chapter Dots + Live Grabbing / Scroll Hint */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              {BOOK_CHAPTERS.map((ch) => {
                const isActive = !isShut && activeSpread === ch.spreadIndex;
                return (
                  <button
                    key={ch.spreadIndex}
                    type="button"
                    onClick={() => triggerProgrammaticJump(ch.spreadIndex)}
                    aria-label={ch.fullTitle[lang]}
                    title={`${ch.fullTitle[lang]} (p.${ch.pages})`}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-7'
                        : 'w-2 bg-amber-900/25 hover:bg-[var(--accent-primary)]/70 dark:bg-amber-200/25'
                    }`}
                    style={isActive ? { backgroundColor: ch.ribbonColor } : undefined}
                  />
                );
              })}
            </div>
            <p
              className={`flex items-center gap-1.5 font-sans text-[10px] transition-colors ${
                isGrabbing
                  ? 'font-semibold text-[var(--accent-amber)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {isGrabbing ? (
                <>
                  <HandGrabbing size={13} weight="fill" className="text-[var(--accent-amber)]" />
                  <span>
                    {lang === 'vi'
                      ? 'Đang nắm góc giấy — kéo cong sang trái / phải để lật...'
                      : 'Holding paper corner — drag gently to flex & turn...'}
                  </span>
                </>
              ) : (
                <>
                  <MouseScroll size={12} weight="duotone" className="text-[var(--accent-primary)]" />
                  <span>
                    {restIndex < 0
                      ? lang === 'vi'
                        ? 'Bấm vào bìa hoặc lăn chuột để mở sách'
                        : 'Click the cover or scroll to open the book'
                      : restIndex > TOTAL_LEAVES
                        ? lang === 'vi'
                          ? 'Hết sách · Bấm vào bìa hoặc lăn lên để mở lại'
                          : 'The end · Click the cover or scroll up to reopen'
                        : restIndex < TOTAL_LEAVES
                          ? lang === 'vi'
                            ? 'Lăn chuột hoặc nắm góc dưới kéo cong qua để lật trang'
                            : 'Scroll or grab bottom corner & drag to flex page'
                          : lang === 'vi'
                            ? 'Trang cuối · Lăn tiếp để gấp sách lại'
                            : 'Final spread · Keep scrolling to close the book'}
                  </span>
                </>
              )}
            </p>
          </div>

          <TactileButton
            variant={restIndex > TOTAL_LEAVES ? 'ghost' : 'primary'}
            magnetic={false}
            disabled={restIndex > TOTAL_LEAVES}
            onClick={() => triggerProgrammaticJump(restIndex + 1)}
            className="!rounded-full !px-3.5 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>
              {restIndex < 0
                ? lang === 'vi' ? 'Mở sách' : 'Open'
                : restIndex === TOTAL_LEAVES
                  ? lang === 'vi' ? 'Gấp sách' : 'Close'
                  : lang === 'vi' ? 'Trang sau' : 'Next'}
            </span>
            <ArrowRight size={14} weight="bold" />
          </TactileButton>
        </div>
      </div>
    </section>
  );
}
