import { ArrowLeft, ArrowRight, HandGrabbing, MouseScroll } from '@phosphor-icons/react';
import { BOOK_CHAPTERS, TOTAL_LEAVES } from '../data/bookChapters';
import { Lang } from '../data/portfolioData';
import { TactileButton } from './TactileButton';

interface BookNavProps {
  lang: Lang;
  bookProgress: number;
  isGrabbing: boolean;
  onJumpToSpread: (index: number) => void;
}

/** Prev / next, chapter dots and the live hint under the book. */
export function BookNav({ lang, bookProgress, isGrabbing, onJumpToSpread }: BookNavProps) {
  const restIndex = Math.round(bookProgress);
  return (
    <div className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-full border border-[#5E4226]/16 bg-[#FCF8F0]/88 px-3 py-1.5 shadow-[0_12px_30px_-14px_rgba(42,24,10,0.22)] backdrop-blur-xl transition-colors duration-300 dark:border-[#E5C698]/20 dark:bg-[#14100D]/88">
      <TactileButton
        variant="ghost"
        magnetic={false}
        disabled={restIndex < 0}
        onClick={() => onJumpToSpread(restIndex - 1)}
        className="!rounded-full !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowLeft size={14} weight="bold" />
        <span>{lang === 'vi' ? 'Trang trước' : 'Prev'}</span>
      </TactileButton>

      {/* Center Chapter Dots + Live Grabbing / Scroll Hint */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1.5">
          {BOOK_CHAPTERS.map((ch) => {
            const isActive = restIndex === ch.spreadIndex;
            return (
              <button
                key={ch.spreadIndex}
                type="button"
                onClick={() => onJumpToSpread(ch.spreadIndex)}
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
        onClick={() => onJumpToSpread(restIndex + 1)}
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
  );
}
