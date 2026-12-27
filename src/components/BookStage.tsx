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

export function BookStage({
  lang,
  spreads,
  bookProgress,
  activeSpread,
  onJumpToSpread,
}: BookStageProps) {
  const leftStackWidth = 4 + (bookProgress / TOTAL_LEAVES) * 12;
  const rightStackWidth = 4 + ((TOTAL_LEAVES - bookProgress) / TOTAL_LEAVES) * 12;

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
          {/* Hardcover Outer Case */}
          <div
            className="book-hardcover relative flex w-full items-stretch rounded-[18px] p-[9px] transition-shadow duration-500 xl:p-[12px]"
            style={{ height: 'min(calc(100vh - 152px), 710px)' }}
          >
            {/* Left physical stacked paper thickness edge */}
            <div
              aria-hidden="true"
              className="paper-stack-left shrink-0 rounded-l-[10px] transition-[width] duration-150"
              style={{ width: `${leftStackWidth.toFixed(1)}px` }}
            />

            {/* Inner 2-page 3D Open-Book Core (Direct perspective host + normal 2D z-index stacking) */}
            <div className="book-core relative flex-1 overflow-visible">
              {/* BASE LEFT PAGE (Spread 0 Left — Hardcover Front Plate) */}
              <div
                className="absolute inset-y-0 left-0 w-1/2 overflow-hidden rounded-l-[10px]"
                style={{
                  zIndex: 1,
                  pointerEvents: activeSpread === 0 ? 'auto' : 'none',
                }}
              >
                {spreads[0].left}
              </div>

              {/* BASE RIGHT PAGE (Spread 6 Right — Final Colophon & Resume Page) */}
              <div
                className="absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-[10px]"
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
                  className="pointer-events-none absolute inset-0 z-[22] rounded-[10px]"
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
                      className="book-leaf-face book-leaf-front rounded-r-[10px]"
                      style={{
                        visibility: rawT >= 0.999 ? 'hidden' : 'visible',
                        pointerEvents: frontInteractive ? 'auto' : 'none',
                        boxShadow: isTurning
                          ? `12px 0 32px rgba(15, 23, 42, ${(turnIntensity * 0.28).toFixed(3)})`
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
                      className="book-leaf-face book-leaf-back rounded-l-[10px]"
                      style={{
                        visibility: rawT <= 0.001 ? 'hidden' : 'visible',
                        pointerEvents: backInteractive ? 'auto' : 'none',
                        boxShadow: isTurning
                          ? `-12px 0 32px rgba(15, 23, 42, ${(turnIntensity * 0.26).toFixed(3)})`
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

              {/* Center stitched binding seam line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-[32] w-[3px] -translate-x-1/2 bg-gradient-to-r from-black/22 via-white/25 to-black/25 dark:from-black/65 dark:via-sky-200/15 dark:to-black/65"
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

            {/* Right physical stacked paper thickness edge */}
            <div
              aria-hidden="true"
              className="paper-stack-right shrink-0 rounded-r-[10px] transition-[width] duration-150"
              style={{ width: `${rightStackWidth.toFixed(1)}px` }}
            />

            {/* Protruding Right-Edge Indexed Bookmark Ribbon Tabs */}
            <nav
              aria-label={lang === 'vi' ? 'Thẻ đánh dấu chương sách' : 'Book chapter tabs'}
              className="absolute left-full top-6 z-20 flex flex-col gap-2 pl-0.5"
            >
              {BOOK_CHAPTERS.map((ch) => {
                const isActive = activeSpread === ch.spreadIndex;
                return (
                  <button
                    key={ch.spreadIndex}
                    type="button"
                    onClick={() => onJumpToSpread(ch.spreadIndex)}
                    className={`group relative flex w-[120px] cursor-pointer items-center gap-1.5 rounded-r-xl border border-l-0 py-2 pl-2.5 pr-2.5 text-left font-mono text-[10.5px] font-semibold shadow-md transition-all duration-200 active:scale-[0.96] ${
                      isActive
                        ? 'translate-x-1.5 text-white shadow-lg'
                        : 'translate-x-0 bg-[var(--paper-card)] text-[var(--ink-secondary)] hover:translate-x-1.5 hover:text-[var(--ink-primary)]'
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
