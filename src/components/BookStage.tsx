import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, HandGrabbing, MouseScroll } from '@phosphor-icons/react';
import { BOOK_CHAPTERS, TOTAL_LEAVES, TOTAL_SPREADS } from '../data/bookChapters';
import { Lang } from '../data/portfolioData';
import { SpreadPair } from './BookSpreads';
import { TactileButton } from './TactileButton';

interface BookStageProps {
  lang: Lang;
  spreads: SpreadPair[];
  bookProgress: number; // Continuous 0..6
  activeSpread: number; // Rounded 0..6
  onJumpToSpread: (index: number) => void;
  onDragProgress: (nextBookProgress: number) => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function organicPageEase(t: number) {
  // Natural human hand arc: supple corner pickup -> fluid mid-turn sweep -> soft paper cushion landing
  const smooth = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const gentleCubic = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  return 0.22 * t + 0.56 * smooth + 0.22 * gentleCubic;
}

/**
 * Renders 4 realistic stepped vintage parchment / espresso physical paper layers
 * fanning gently outward with vertical recession and curved barrel sheen.
 */
function SteppedPaperEdge({
  side,
  thicknessRatio,
}: {
  side: 'left' | 'right';
  thicknessRatio: number; // 0..1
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
      style={{ width: `${totalWidth.toFixed(1)}px` }}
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
  const [grabY, setGrabY] = useState(0.88);
  // Subtle extra vertical pull (-1..1) when user drags slightly up or down while turning
  const [dragLiftY, setDragLiftY] = useState(0);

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

      // Update dynamic vertical hand flex (-1 upward lift .. +1 downward pull)
      setDragLiftY(clamp(-dy / 160, -1, 1));

      // Drag right-to-left (dx < 0) turns page forward; drag left-to-right (dx > 0) turns back
      const nextProgress = clamp(
        state.startProgress - dx / state.pageSpan,
        0,
        TOTAL_LEAVES
      );
      state.currentProgress = nextProgress;
      onDragProgress(nextProgress);
    };

    const finishDrag = () => {
      const state = dragStateRef.current;
      if (!state.active) return;
      state.active = false;
      setIsGrabbing(false);
      setDragLiftY(0);

      // Quick click on curled bottom-right / bottom-left corner without dragging -> natural 1-page turn!
      if (!state.hasDragged) {
        if (state.cornerHint === 'next') {
          setGrabY(0.92);
          onJumpToSpread(Math.min(TOTAL_SPREADS - 1, Math.round(state.startProgress) + 1));
        } else if (state.cornerHint === 'prev') {
          setGrabY(0.92);
          onJumpToSpread(Math.max(0, Math.round(state.startProgress) - 1));
        }
        return;
      }

      const deltaProgress = state.currentProgress - state.startProgress;
      const vx = state.velocityX;
      let targetSpread = Math.round(state.currentProgress);

      if (deltaProgress > 0.13 || vx < -0.42) {
        targetSpread = Math.min(
          TOTAL_SPREADS - 1,
          Math.max(Math.round(state.currentProgress), Math.floor(state.startProgress) + 1)
        );
      } else if (deltaProgress < -0.13 || vx > 0.42) {
        targetSpread = Math.max(
          0,
          Math.min(Math.round(state.currentProgress), Math.ceil(state.startProgress) - 1)
        );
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
          : 0.88;

    setGrabY(computedGrabY);
    setDragLiftY(0);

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
    setGrabY(0.88);
    setDragLiftY(0);
    onJumpToSpread(targetSpread);
  };

  const leftRatio = clamp(bookProgress / TOTAL_LEAVES, 0, 1);
  const rightRatio = clamp((TOTAL_LEAVES - bookProgress) / TOTAL_LEAVES, 0, 1);

  const activeTurnFraction = bookProgress - Math.floor(bookProgress);
  const activeEased = organicPageEase(activeTurnFraction);
  const castShadowIntensity = Math.sin(activeEased * Math.PI);
  // Bias (-1 = top corner pulled, +1 = bottom corner pulled)
  const cornerBiasY = (grabY - 0.5) * 2;

  return (
    <section
      aria-label={lang === 'vi' ? 'Cuốn sách Portfolio 3D tương tác' : 'Interactive 3D Portfolio Book'}
      className="relative z-10 hidden lg:block"
      style={{ height: '640vh' }}
    >
      {/* Sticky full-viewport stage keeping the open book centered as user scrolls or drags */}
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-between px-6 pb-4 pt-[72px] xl:px-10">
        {/* Centered 3D Open-Book Assembly + Protruding Bookmark Ribbons */}
        <div className="book-scene relative my-auto flex w-full max-w-[1260px] items-center justify-center pr-28 xl:pr-32">
          {/* Sculpted gull-wing ambient shadow resting on the desk beneath the book */}
          <div
            aria-hidden="true"
            className="book-desk-shadow pointer-events-none absolute -bottom-5 left-4 right-32 h-12 rounded-full blur-xl xl:right-36"
          />

          {/* Classic Heirloom Hardcover Outer Case */}
          <div
            className="book-hardcover relative flex w-full items-stretch rounded-[12px] px-[10px] py-[11px] transition-shadow duration-500 xl:px-[13px] xl:py-[13px]"
            style={{ height: 'min(calc(100vh - 154px), 706px)' }}
          >
            {/* Embossed antique gold inner endpaper perimeter on the hardcover board */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] rounded-[9px] border border-amber-200/20 dark:border-amber-300/15"
            />

            {/* Top & Bottom Curved Vintage Leather Spine Ridge + Authentic Woven Headband (below lifting leaves!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[3px] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
            >
              <div className="h-[6px] w-14 rounded-t-full bg-gradient-to-b from-[#2A170E] to-[#4A2C1D] shadow-sm dark:from-[#120A06] dark:to-[#291810]" />
              <div className="book-headband h-[5px] w-9 rounded-t-[2px]" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[3px] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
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
              }}
            />

            {/* Left stepped multi-layer vintage parchment paper edge */}
            <SteppedPaperEdge side="left" thicknessRatio={leftRatio} />

            {/* Inner 2-page 3D Open-Book Core (z-20 sits above headbands so lifting leaves never clip under spine!) */}
            <div
              ref={bookCoreRef}
              onPointerDown={handleBookPointerDown}
              className={`book-core book-grab-surface relative z-20 flex-1 overflow-visible shadow-[0_0_0_1px_var(--paper-edge-seam)] ${
                isGrabbing ? 'cursor-grabbing' : ''
              }`}
            >
              {/* BASE LEFT PAGE (Spread 0 Left — Heirloom Leather Frontispiece Plate) */}
              <div
                className="absolute inset-y-0 left-0 w-1/2 overflow-hidden rounded-l-[2px]"
                style={{
                  zIndex: 1,
                  pointerEvents: activeSpread === 0 ? 'auto' : 'none',
                }}
              >
                {spreads[0].left}
              </div>

              {/* BASE RIGHT PAGE (Spread 6 Right — Final Colophon & Resume Page) */}
              <div
                className="absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-[2px]"
                style={{
                  zIndex: 1,
                  pointerEvents: activeSpread === TOTAL_SPREADS - 1 ? 'auto' : 'none',
                }}
              >
                {spreads[TOTAL_SPREADS - 1].right}
              </div>

              {/* Moving curved cast shadow sweeping across underlying pages beneath the bending leaf */}
              {castShadowIntensity > 0.015 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[22] overflow-hidden rounded-[2px]"
                >
                  <div
                    className="absolute inset-y-[-10%] w-[52%]"
                    style={{
                      left: `${(64 - activeEased * 44).toFixed(1)}%`,
                      transform: `skewX(${(-cornerBiasY * 9 * castShadowIntensity).toFixed(2)}deg)`,
                      background: `linear-gradient(to right, rgba(42, 24, 10, ${(
                        castShadowIntensity * 0.3
                      ).toFixed(3)}) 0%, rgba(42, 24, 10, ${(
                        castShadowIntensity * 0.14
                      ).toFixed(3)}) 45%, transparent 100%)`,
                      filter: 'blur(10px)',
                    }}
                  />
                </div>
              )}

              {/* 6 PHYSICAL FLEXIBLE 3D TURNING LEAVES (leafIndex 0..5) */}
              {Array.from({ length: TOTAL_LEAVES }).map((_, leafIndex) => {
                const rawT = clamp(bookProgress - leafIndex, 0, 1);
                const easedT = organicPageEase(rawT);
                const angleY = -180 * easedT;
                const arch = Math.sin(easedT * Math.PI); // 0 -> 1 -> 0 across full turn
                const isTurning = rawT > 0.001 && rawT < 0.999;

                // Spine-locked natural paper flex (subtle & organic so sheet stays cleanly inside book frame)
                const liftZ = isTurning ? 12 * arch : 0;
                const flexSkewY = isTurning
                  ? (-2.2 * cornerBiasY - 1.0 * dragLiftY) * arch
                  : 0;
                const bowRotateX = isTurning
                  ? (2.4 * cornerBiasY + 0.9 * dragLiftY) * arch
                  : 0;

                // Dynamic curved corner peel flap size during initial lift (peaks around 20-35% turn)
                const peelEnvelope = isTurning
                  ? Math.sin(clamp(easedT / 0.54, 0, 1) * Math.PI)
                  : 0;
                const peelW = Math.round(peelEnvelope * (58 + Math.abs(cornerBiasY) * 34));
                const peelH = Math.round(peelW * 1.12);
                const pullFromBottom = cornerBiasY >= 0;

                // Exact diagonal clip-path cutaway so ZERO flat paper corner sticks out behind the folded flap!
                const frontClipPath =
                  peelW > 4
                    ? pullFromBottom
                      ? `polygon(0 0, 100% 0, 100% calc(100% - ${peelH}px), calc(100% - ${peelW}px) 100%, 0 100%)`
                      : `polygon(0 0, calc(100% - ${peelW}px) 0, 100% ${peelH}px, 100% 100%, 0 100%)`
                    : undefined;

                // Rolling cylindrical paper-bend highlight position sweeping across the curved page
                const bendCrestPos = (84 - easedT * 68).toFixed(1);
                const bendAngle = (pullFromBottom ? -11 : 11) * arch;

                // Active turning leaf sits at zIndex 40 (ALWAYS above center spine crease z-18 & headbands z-10!)
                const zIndex = isTurning
                  ? 40
                  : rawT <= 0.001
                    ? 15 - leafIndex
                    : 8 + leafIndex;

                const frontInteractive = !isTurning && !isGrabbing && activeSpread === leafIndex;
                const backInteractive = !isTurning && !isGrabbing && activeSpread === leafIndex + 1;

                const leafTransform = isTurning
                  ? `translateZ(${liftZ.toFixed(1)}px) rotateX(${bowRotateX.toFixed(2)}deg) rotateY(${angleY.toFixed(2)}deg) skewY(${flexSkewY.toFixed(2)}deg)`
                  : `rotateY(${angleY.toFixed(2)}deg)`;

                return (
                  <div
                    key={leafIndex}
                    className="book-leaf"
                    style={{
                      zIndex,
                      transform: leafTransform,
                      willChange: isTurning || isGrabbing ? 'transform' : 'auto',
                      pointerEvents: 'none',
                    }}
                  >
                    {/* FRONT FACE (Right side of spread `leafIndex`) */}
                    <div
                      className="book-leaf-face book-leaf-front rounded-r-[2px]"
                      style={{
                        visibility: rawT >= 0.999 ? 'hidden' : 'visible',
                        pointerEvents: frontInteractive ? 'auto' : 'none',
                        clipPath: frontClipPath,
                        boxShadow: isTurning
                          ? `16px ${(pullFromBottom ? -10 : 10) * arch}px 36px rgba(42, 24, 10, ${(
                              arch * 0.36
                            ).toFixed(3)})`
                          : undefined,
                      }}
                    >
                      {spreads[leafIndex].right}

                      {/* Cylindrical rolling paper-bend highlight ridge & concave valley shadow */}
                      {arch > 0.01 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: `linear-gradient(${(90 + bendAngle).toFixed(1)}deg,
                              rgba(42, 24, 10, ${(0.08 * arch).toFixed(3)}) 0%,
                              rgba(42, 24, 10, ${(0.28 * arch).toFixed(3)}) ${Math.max(8, Number(bendCrestPos) - 24)}%,
                              rgba(255, 250, 236, ${(0.42 * arch).toFixed(3)}) ${bendCrestPos}%,
                              rgba(42, 24, 10, ${(0.24 * arch).toFixed(3)}) ${Math.min(98, Number(bendCrestPos) + 18)}%,
                              rgba(42, 24, 10, ${(0.34 * arch).toFixed(3)}) 100%)`,
                          }}
                        />
                      )}

                      {/* Curved SVG folded paper corner matched 1:1 to the exact clip-path cutaway! */}
                      {peelW > 4 && (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          className={`pointer-events-none absolute right-0 z-[31] overflow-visible ${
                            pullFromBottom ? 'bottom-0' : 'top-0'
                          }`}
                          style={{
                            width: `${peelW}px`,
                            height: `${peelH}px`,
                            filter: pullFromBottom
                              ? 'drop-shadow(-5px -5px 9px rgba(20, 12, 5, 0.32))'
                              : 'drop-shadow(-5px 5px 9px rgba(20, 12, 5, 0.32))',
                          }}
                        >
                          <defs>
                            <linearGradient
                              id={`peelGrad-${leafIndex}-${pullFromBottom ? 'b' : 't'}`}
                              x1={pullFromBottom ? '12%' : '12%'}
                              y1={pullFromBottom ? '14%' : '86%'}
                              x2="65%"
                              y2="50%"
                            >
                              <stop offset="0%" stopColor="var(--peel-edge)" />
                              <stop offset="48%" stopColor="var(--peel-highlight)" />
                              <stop offset="86%" stopColor="var(--peel-mid)" />
                              <stop offset="100%" stopColor="var(--peel-edge)" />
                            </linearGradient>
                          </defs>
                          <path
                            d={
                              pullFromBottom
                                ? 'M 0,100 Q 10,50 18,18 Q 52,10 100,0 Z'
                                : 'M 0,0 Q 10,50 18,82 Q 52,90 100,100 Z'
                            }
                            fill={`url(#peelGrad-${leafIndex}-${pullFromBottom ? 'b' : 't'})`}
                            stroke="var(--paper-edge-seam)"
                            strokeWidth="1.2"
                          />
                        </svg>
                      )}
                    </div>

                    {/* BACK FACE (Left side of spread `leafIndex + 1`) */}
                    <div
                      className="book-leaf-face book-leaf-back rounded-l-[2px]"
                      style={{
                        visibility: rawT <= 0.001 ? 'hidden' : 'visible',
                        pointerEvents: backInteractive ? 'auto' : 'none',
                        boxShadow: isTurning
                          ? `-16px ${(pullFromBottom ? -10 : 10) * arch}px 36px rgba(42, 24, 10, ${(
                              arch * 0.34
                            ).toFixed(3)})`
                          : undefined,
                      }}
                    >
                      {spreads[leafIndex + 1].left}

                      {/* Rolling highlight & soft landing shadow across curved back face */}
                      {arch > 0.01 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: `linear-gradient(${(90 - bendAngle).toFixed(1)}deg,
                              rgba(42, 24, 10, ${(0.3 * arch).toFixed(3)}) 0%,
                              rgba(255, 250, 236, ${(0.34 * arch).toFixed(3)}) ${(100 - Number(bendCrestPos)).toFixed(1)}%,
                              rgba(42, 24, 10, ${(0.2 * arch).toFixed(3)}) ${Math.min(96, 100 - Number(bendCrestPos) + 22).toFixed(1)}%,
                              rgba(42, 24, 10, ${(0.06 * arch).toFixed(3)}) 100%)`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Center recessed stitched book-spine crease + thread (z-18/19: ABOVE resting pages 1..15, BELOW turning leaf 40!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-[18] w-[5px] -translate-x-1/2 bg-gradient-to-r from-[#2B180C]/34 via-black/48 to-[#2B180C]/28 dark:from-black/75 dark:via-black/95 dark:to-black/75"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 left-1/2 z-[19] w-[1px] -translate-x-1/2 opacity-40"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, rgba(255,244,220,0.7) 0px, rgba(255,244,220,0.7) 14px, transparent 14px, transparent 42px)',
                }}
              />

              {/* Interactive Bottom-Left Curled Page Corner (Click OR Hold & Drag right to flip back!) */}
              {!isGrabbing && castShadowIntensity <= 0.015 && activeSpread > 0 && (
                <button
                  type="button"
                  data-drag-corner="prev"
                  onPointerDown={(e) => startGrabSession(e, 'prev')}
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
              {!isGrabbing && castShadowIntensity <= 0.015 && activeSpread < TOTAL_SPREADS - 1 && (
                <button
                  type="button"
                  data-drag-corner="next"
                  onPointerDown={(e) => startGrabSession(e, 'next')}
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
            <SteppedPaperEdge side="right" thicknessRatio={rightRatio} />

            {/* Die-cut Right-Edge Index Bookmark Tabs tucked flush into the book edge */}
            <nav
              aria-label={lang === 'vi' ? 'Thẻ đánh dấu chương sách' : 'Book chapter tabs'}
              className="absolute left-[calc(100%-2px)] top-7 z-20 flex flex-col gap-1.5"
            >
              {BOOK_CHAPTERS.map((ch) => {
                const isActive = activeSpread === ch.spreadIndex;
                return (
                  <button
                    key={ch.spreadIndex}
                    type="button"
                    onClick={() => triggerProgrammaticJump(ch.spreadIndex)}
                    className={`group relative flex w-[122px] cursor-pointer items-center gap-1.5 rounded-r-lg border border-l-0 py-2 pl-3 pr-2.5 text-left font-mono text-[10.5px] font-semibold transition-all duration-200 active:scale-[0.97] ${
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
            disabled={activeSpread === 0}
            onClick={() => triggerProgrammaticJump(Math.max(0, activeSpread - 1))}
            className="!rounded-full !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>{lang === 'vi' ? 'Trang trước' : 'Prev'}</span>
          </TactileButton>

          {/* Center Chapter Dots + Live Grabbing / Scroll Hint */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              {BOOK_CHAPTERS.map((ch) => {
                const isActive = activeSpread === ch.spreadIndex;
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
              className={`flex items-center gap-1.5 font-mono text-[10px] transition-colors ${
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
                    {activeSpread < TOTAL_SPREADS - 1
                      ? lang === 'vi'
                        ? 'Lăn chuột hoặc nắm góc dưới kéo cong qua để lật trang'
                        : 'Scroll or grab bottom corner & drag to flex page'
                      : lang === 'vi'
                        ? 'Trang cuối · Lăn lên hoặc nắm góc trái kéo ngược về'
                        : 'Final spread · Scroll up or grab left corner to turn back'}
                  </span>
                </>
              )}
            </p>
          </div>

          <TactileButton
            variant={activeSpread === TOTAL_SPREADS - 1 ? 'ghost' : 'primary'}
            magnetic={false}
            disabled={activeSpread === TOTAL_SPREADS - 1}
            onClick={() => triggerProgrammaticJump(Math.min(TOTAL_SPREADS - 1, activeSpread + 1))}
            className="!rounded-full !px-3.5 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{lang === 'vi' ? 'Trang sau' : 'Next'}</span>
            <ArrowRight size={14} weight="bold" />
          </TactileButton>
        </div>
      </div>
    </section>
  );
}
