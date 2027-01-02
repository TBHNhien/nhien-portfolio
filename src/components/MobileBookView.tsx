import { BOOK_CHAPTERS } from '../data/bookChapters';
import { Lang } from '../data/portfolioData';
import { SpreadPair } from './BookSpreads';

interface MobileBookViewProps {
  lang: Lang;
  spreads: SpreadPair[];
  onJumpToSpread: (index: number) => void;
}

/**
 * Responsive Editorial Book Folio Stack for small screens, reduced motion and browsers without WebGL2.
 * Keeps authentic hardcover + paper styling, generous tap targets, and zero horizontal overflow.
 */
export function MobileBookView({ lang, spreads, onJumpToSpread }: MobileBookViewProps) {
  return (
    <main className="relative z-10 mx-auto max-w-2xl px-3.5 pb-16 pt-20">
      {/* Compact Horizontal Chapter Quick-Jump Strip */}
      <nav
        aria-label={lang === 'vi' ? 'Mục lục di động' : 'Mobile chapter navigation'}
        className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1"
      >
        {BOOK_CHAPTERS.map((ch) => (
          <button
            key={ch.spreadIndex}
            type="button"
            onClick={() => onJumpToSpread(ch.spreadIndex)}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--paper-border-strong)] bg-[var(--paper-card)] px-3 py-2 font-mono text-[11px] font-semibold text-[var(--ink-primary)] shadow-xs transition-all active:scale-95"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: ch.ribbonColor }}
            />
            <span>{ch.shortTitle[lang]}</span>
          </button>
        ))}
      </nav>

      {/* Stacked Book Folio Spreads */}
      <div className="space-y-6">
        {spreads.map((spread, idx) => {
          const ch = BOOK_CHAPTERS[idx];
          return (
            <section
              key={spread.index}
              id={`mobile-spread-${spread.index}`}
              className="scroll-mt-20 space-y-3"
            >
              {/* Chapter ribbon label */}
              <div className="flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-wider text-[#E6DCC8]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: ch.ribbonColor }}
                  />
                  {ch.code} · {ch.fullTitle[lang]}
                </span>
                <span className="font-sans text-[10px] text-[#B5A892]">
                  p.{ch.pages}
                </span>
              </div>

              {/* Left Page Card */}
              <div className="book-hardcover rounded-2xl p-1.5">
                <div className="min-h-[420px] overflow-hidden rounded-[12px]">
                  {spread.left}
                </div>
              </div>

              {/* Right Page Card */}
              <div className="book-hardcover rounded-2xl p-1.5">
                <div className="min-h-[420px] overflow-hidden rounded-[12px]">
                  {spread.right}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
