import { ArrowLeft, ArrowRight, MouseScroll } from '@phosphor-icons/react';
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
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function organicPageEase(t: number) {
  // Blended linear + cosine ease so pages react immediately to slight scroll and land softly
  const cosine = 0.5 - 0.5 * Math.cos(Math.PI * t);
  return 0.28 * t + 0.72 * cosine;
}

/**
 * Renders 4 realistic stepped ivory/obsidian physical paper layers fanning gently outward
 * with vertical recession and curved barrel sheen — replacing flat harsh striped borders.
 */
function SteppedPaperEdge({
  side,
  thicknessRatio,
}: {
  side: 'left' | 'right';
  thicknessRatio: number; // 0..1
}) {
  const isLeft = side === 'left';
  // Total physical fanned block width ranges smoothly from 5px (thin) to 20px (full stack)
  const totalWidth = 5 + thicknessRatio * 15;
  const layers = [
    { insetY: 0, bg: 'var(--paper-edge-1)', weight: 0.28 },
    { insetY: 1.5, bg: 'var(--paper-edge-2)', weight: 0.26 },
    { insetY: 3, bg: 'var(--paper-edge-3)', weight: 0.24 },
    { insetY: 4.5, bg: 'var(--paper-edge-4)', weight: 0.22 },
  ];

  // Accumulate widths from inner (closest to open page) to outer (closest to hardcover board)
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
                ? '-1px 0 3px rgba(15, 23, 42, 0.14)'
                : '1px 0 3px rgba(15, 23, 42, 0.14)',
            }}
          />
        );
      })}
      {/* Soft top-to-bottom 3D barrel highlight over the stacked paper rim */}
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
}: BookStageProps) {
  const leftRatio = clamp(bookProgress / TOTAL_LEAVES, 0, 1);
  const rightRatio = clamp((TOTAL_LEAVES - bookProgress) / TOTAL_LEAVES, 0, 1);

  const activeTurnFraction = bookProgress - Math.floor(bookProgress);
  const castShadowIntensity = Math.sin(activeTurnFraction * Math.PI);

  return (
    <section
      aria-label={lang === 'vi' ? 'Cuốn sách Portfolio 3D tương tác' : 'Interactive 3D Portfolio Book'}
      className="relative z-10 hidden lg:block"
      style={{ height: '640vh' }}
    >
      {/* Sticky full-viewport stage keeping the open book centered as user scrolls */}
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-between px-6 pb-4 pt-[72px] xl:px-10">
        {/* Centered 3D Open-Book Assembly + Protruding Bookmark Ribbons */}
        <div className="book-scene relative my-auto flex w-full max-w-[1260px] items-center justify-center pr-28 xl:pr-32">
          {/* Sculpted gull-wing ambient shadow resting on the studio desk beneath the book */}
          <div
            aria-hidden="true"
            className="book-desk-shadow pointer-events-none absolute -bottom-5 left-4 right-32 h-12 rounded-full blur-xl xl:right-36"
          />

          {/* Hardcover Outer Case (authentic cloth overhang boards + central spine ridge) */}
          <div
            className="book-hardcover relative flex w-full items-stretch rounded-[12px] px-[10px] py-[11px] transition-shadow duration-500 xl:px-[13px] xl:py-[13px]"
            style={{ height: 'min(calc(100vh - 154px), 706px)' }}
          >
            {/* Subtle embossed gold/sky hairline inner endpaper perimeter on the hardcover board */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] rounded-[9px] border border-white/12 dark:border-sky-300/12"
            />

            {/* Top & Bottom Curved Spine Binding Ridge + Authentic Woven Headband */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[3px] left-1/2 z-30 flex -translate-x-1/2 flex-col items-center"
            >
              <div className="h-[6px] w-14 rounded-t-full bg-gradient-to-b from-[#0A1F36] to-[#123354] shadow-sm dark:from-[#040A15] dark:to-[#0C1B33]" />
              <div className="book-headband h-[5px] w-9 rounded-t-[2px]" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[3px] left-1/2 z-30 flex -translate-x-1/2 flex-col items-center"
            >
              <div className="book-headband h-[5px] w-9 rounded-b-[2px]" />
              <div className="h-[6px] w-14 rounded-b-full bg-gradient-to-t from-[#08192C] to-[#123354] shadow-sm dark:from-[#040A15] dark:to-[#0C1B33]" />
            </div>

            {/* Luxury Satin Bookmark Ribbon draping softly from the bottom of the center spine */}
            <div
              aria-hidden="true"
              className="book-satin-ribbon pointer-events-none absolute -bottom-6 left-1/2 z-20 h-8 w-3.5 -translate-x-[35%] transition-transform duration-500"
              style={{
                transform: `translateX(-35%) rotate(${(activeSpread * 0.9 - 2.5).toFixed(1)}deg)`,
              }}
            />

            {/* Left stepped multi-layer physical paper edge */}
            <SteppedPaperEdge side="left" thicknessRatio={leftRatio} />

            {/* Inner 2-page 3D Open-Book Core (Direct perspective host + normal 2D z-index stacking) */}
            <div className="book-core relative flex-1 overflow-visible shadow-[0_0_0_1px_var(--paper-edge-seam)]">
              {/* BASE LEFT PAGE (Spread 0 Left — Hardcover Frontispiece Plate) */}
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

              {/* Dynamic ambient cast shadow falling onto stationary pages during mid-turn */}
              {castShadowIntensity > 0.02 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[22] rounded-[2px]"
                  style={{
                    background: `radial-gradient(ellipse 46% 95% at 50% 50%, rgba(15, 23, 42, ${(
                      castShadowIntensity * 0.24
                    ).toFixed(3)}) 0%, transparent 72%)`,
                  }}
                />
              )}

              {/* 6 PHYSICAL 3D TURNING LEAVES (leafIndex 0..5) */}
              {Array.from({ length: TOTAL_LEAVES }).map((_, leafIndex) => {
                const rawT = clamp(bookProgress - leafIndex, 0, 1);
                const easedT = organicPageEase(rawT);
                const angle = -180 * easedT;
                const turnIntensity = Math.sin(easedT * Math.PI);

                const isTurning = rawT > 0.001 && rawT < 0.999;
                const zIndex = isTurning
                  ? 30
                  : rawT <= 0.001
                    ? 15 - leafIndex
                    : 8 + leafIndex;

                const frontInteractive = !isTurning && activeSpread === leafIndex;
                const backInteractive = !isTurning && activeSpread === leafIndex + 1;

                return (
                  <div
                    key={leafIndex}
                    className="book-leaf"
                    style={{
                      zIndex,
                      transform: `rotateY(${angle.toFixed(2)}deg)`,
                      pointerEvents: 'none',
                    }}
                  >
                    {/* FRONT FACE (Right side of spread `leafIndex`) */}
                    <div
                      className="book-leaf-face book-leaf-front rounded-r-[2px]"
                      style={{
                        visibility: rawT >= 0.999 ? 'hidden' : 'visible',
                        pointerEvents: frontInteractive ? 'auto' : 'none',
                        boxShadow: isTurning
                          ? `14px 0 34px rgba(15, 23, 42, ${(turnIntensity * 0.3).toFixed(3)})`
                          : undefined,
                      }}
                    >
                      {spreads[leafIndex].right}

                      {/* Realistic paper darkening/curve lighting as front face lifts */}
                      {turnIntensity > 0.01 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background:
                              'linear-gradient(to left, rgba(15, 23, 42, 0.26) 0%, rgba(15, 23, 42, 0.06) 45%, rgba(255, 255, 255, 0.16) 100%)',
                            opacity: turnIntensity * 0.9,
                          }}
                        />
                      )}
                    </div>

                    {/* BACK FACE (Left side of spread `leafIndex + 1`) */}
                    <div
                      className="book-leaf-face book-leaf-back rounded-l-[2px]"
                      style={{
                        visibility: rawT <= 0.001 ? 'hidden' : 'visible',
                        pointerEvents: backInteractive ? 'auto' : 'none',
                        boxShadow: isTurning
                          ? `-14px 0 34px rgba(15, 23, 42, ${(turnIntensity * 0.28).toFixed(3)})`
                          : undefined,
                      }}
                    >
                      {spreads[leafIndex + 1].left}

                      {/* Realistic paper highlight/shadow as back face lands onto left stack */}
                      {turnIntensity > 0.01 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background:
                              'linear-gradient(to right, rgba(15, 23, 42, 0.22) 0%, rgba(255, 255, 255, 0.18) 55%, rgba(15, 23, 42, 0.06) 100%)',
                            opacity: turnIntensity * 0.85,
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Center recessed stitched book-spine crease + delicate thread marks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-[32] w-[5px] -translate-x-1/2 bg-gradient-to-r from-slate-900/28 via-black/40 to-slate-900/24 dark:from-black/75 dark:via-black/95 dark:to-black/75"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 left-1/2 z-[33] w-[1px] -translate-x-1/2 opacity-40"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, rgba(255,255,255,0.65) 0px, rgba(255,255,255,0.65) 14px, transparent 14px, transparent 42px)',
                }}
              />

              {/* Interactive Bottom-Left Curled Page Corner (Previous Spread) */}
              {activeSpread > 0 && (
                <button
                  type="button"
                  onClick={() => onJumpToSpread(activeSpread - 1)}
                  title={lang === 'vi' ? 'Lật về trang trước' : 'Turn to previous spread'}
                  aria-label={lang === 'vi' ? 'Lật về trang trước' : 'Turn to previous spread'}
                  className="corner-curl-prev"
                />
              )}

              {/* Interactive Bottom-Right Curled Page Corner (Next Spread) */}
              {activeSpread < TOTAL_SPREADS - 1 && (
                <button
                  type="button"
                  onClick={() => onJumpToSpread(activeSpread + 1)}
                  title={lang === 'vi' ? 'Lật sang trang tiếp theo' : 'Turn to next spread'}
                  aria-label={lang === 'vi' ? 'Lật sang trang tiếp theo' : 'Turn to next spread'}
                  className="corner-curl-next"
                />
              )}
            </div>

            {/* Right stepped multi-layer physical paper edge */}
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
                    onClick={() => onJumpToSpread(ch.spreadIndex)}
                    className={`group relative flex w-[122px] cursor-pointer items-center gap-1.5 rounded-r-lg border border-l-0 py-2 pl-3 pr-2.5 text-left font-mono text-[10.5px] font-semibold transition-all duration-200 active:scale-[0.97] ${
                      isActive
                        ? 'translate-x-1 text-white shadow-[4px_4px_12px_-2px_rgba(15,23,42,0.28)]'
                        : 'translate-x-0 bg-[var(--paper-card)] text-[var(--ink-secondary)] shadow-[inset_6px_0_8px_-6px_rgba(15,23,42,0.24),2px_3px_8px_-3px_rgba(15,23,42,0.16)] hover:translate-x-1 hover:text-[var(--ink-primary)]'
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

        {/* Bottom Floating Tactile Book Navigation & Scroll Guidance Bar */}
        <div
          className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-full border px-3 py-1.5 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.22)] backdrop-blur-xl transition-colors duration-400"
          style={{
            backgroundColor: 'var(--glass-bar-bg)',
            borderColor: 'var(--glass-bar-border)',
          }}
        >
          <TactileButton
            variant="ghost"
            magnetic={false}
            disabled={activeSpread === 0}
            onClick={() => onJumpToSpread(Math.max(0, activeSpread - 1))}
            className="!rounded-full !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>{lang === 'vi' ? 'Trang trước' : 'Prev'}</span>
          </TactileButton>

          {/* Center Chapter Dots + Subtle Scroll Hint */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              {BOOK_CHAPTERS.map((ch) => {
                const isActive = activeSpread === ch.spreadIndex;
                return (
                  <button
                    key={ch.spreadIndex}
                    type="button"
                    onClick={() => onJumpToSpread(ch.spreadIndex)}
                    aria-label={ch.fullTitle[lang]}
                    title={`${ch.fullTitle[lang]} (p.${ch.pages})`}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                      isActive ? 'w-7' : 'w-2 bg-slate-400/45 hover:bg-[var(--accent-primary)]/70'
                    }`}
                    style={isActive ? { backgroundColor: ch.ribbonColor } : undefined}
                  />
                );
              })}
            </div>
            <p className="flex items-center gap-1 font-mono text-[10px] text-[var(--ink-muted)]">
              <MouseScroll size={12} weight="duotone" className="text-[var(--accent-primary)]" />
              <span>
                {activeSpread < TOTAL_SPREADS - 1
                  ? lang === 'vi'
                    ? 'Lăn chuột nhẹ xuống để mở từng trang sách 3D'
                    : 'Scroll smoothly down to turn each 3D page'
                  : lang === 'vi'
                    ? 'Trang cuối cuốn sách · Lăn lên hoặc bấm bìa để xem lại'
                    : 'Final spread · Scroll up or flip back to cover'}
              </span>
            </p>
          </div>

          <TactileButton
            variant={activeSpread === TOTAL_SPREADS - 1 ? 'ghost' : 'primary'}
            magnetic={false}
            disabled={activeSpread === TOTAL_SPREADS - 1}
            onClick={() => onJumpToSpread(Math.min(TOTAL_SPREADS - 1, activeSpread + 1))}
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
