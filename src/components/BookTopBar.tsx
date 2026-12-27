import { BookOpenText, DownloadSimple, MoonStars, SunDim, Translate } from '@phosphor-icons/react';
import { BOOK_CHAPTERS } from '../data/bookChapters';
import { Lang, PROFILE } from '../data/portfolioData';
import { Theme } from '../types/theme';
import { TactileButton } from './TactileButton';

interface BookTopBarProps {
  lang: Lang;
  onToggleLang: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  activeSpread: number;
  scrollProgress: number;
  onJumpToSpread: (index: number) => void;
}

export function BookTopBar({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  activeSpread,
  scrollProgress,
  onJumpToSpread,
}: BookTopBarProps) {
  const chapter = BOOK_CHAPTERS[activeSpread] ?? BOOK_CHAPTERS[0];
  const isLight = theme === 'light';

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-2.5 sm:px-5">
      <div
        className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 overflow-hidden rounded-2xl border px-3 py-2 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-colors duration-400 sm:px-4"
        style={{
          backgroundColor: 'var(--glass-bar-bg)',
          borderColor: 'var(--glass-bar-border)',
        }}
      >
        {/* Reading progress hairline at top edge of bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-slate-500/10"
        >
          <div
            className="h-full origin-left bg-gradient-to-r from-[#0284C7] via-[#10B981] to-[#D97706] transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${Math.max(0.03, scrollProgress)})` }}
          />
        </div>

        {/* Brand / Return to cover */}
        <button
          type="button"
          onClick={() => onJumpToSpread(0)}
          className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition-transform duration-200 hover:translate-y-[-1px] active:scale-[0.97]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284C7] to-[#10B981] font-mono text-xs font-bold text-white shadow-[0_6px_16px_-6px_rgba(2,132,199,0.65)] transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
            HN
          </span>
          <div className="hidden sm:block">
            <p className="font-display text-xs font-bold tracking-tight text-[var(--ink-primary)] sm:text-sm">
              {PROFILE.fullName[lang]}
            </p>
            <p className="font-mono text-[10px] text-[var(--ink-muted)]">
              Engineering Monograph · 2026
            </p>
          </div>
        </button>

        {/* Center live book spread indicator (Desktop) */}
        <div className="hidden items-center gap-2 rounded-full border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-1.5 shadow-xs md:flex">
          <BookOpenText size={15} weight="duotone" className="text-[var(--accent-primary)]" />
          <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
            {lang === 'vi' ? `Trang ${chapter.pages}` : `Pages ${chapter.pages}`}
          </span>
          <span className="text-[var(--paper-border-strong)]">/</span>
          <span className="font-sans text-xs font-medium text-[var(--ink-secondary)]">
            {chapter.fullTitle[lang]}
          </span>
        </div>

        {/* Right Controls: Theme Switcher + Language + Download CV */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Animated Sun / Moon Light-Dark Theme Toggle */}
          <TactileButton
            variant="secondary"
            magnetic={false}
            onClick={onToggleTheme}
            aria-label={isLight ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
            title={isLight ? (lang === 'vi' ? 'Đổi sang chế độ Tối' : 'Switch to Dark Mode') : (lang === 'vi' ? 'Đổi sang chế độ Sáng' : 'Switch to Light Mode')}
            className="!rounded-full !px-2.5 !py-1.5 text-xs sm:!px-3"
          >
            <span className="relative flex h-4 w-4 items-center justify-center">
              <SunDim
                size={16}
                weight="fill"
                className={`absolute text-amber-500 transition-all duration-400 ${
                  isLight ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'
                }`}
              />
              <MoonStars
                size={15}
                weight="fill"
                className={`absolute text-sky-400 transition-all duration-400 ${
                  isLight ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
                }`}
              />
            </span>
            <span className="font-display text-[11px] font-semibold">
              {isLight
                ? lang === 'vi'
                  ? 'Sáng'
                  : 'Light'
                : lang === 'vi'
                  ? 'Tối'
                  : 'Dark'}
            </span>
          </TactileButton>

          {/* Language Toggle */}
          <TactileButton
            variant="pill"
            magnetic={false}
            onClick={onToggleLang}
            aria-label="Toggle Vietnamese and English"
            className="!rounded-full !px-2.5 !py-1.5 font-mono text-[11px] font-semibold"
          >
            <Translate size={14} weight="bold" className="text-[var(--accent-primary)]" />
            <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
          </TactileButton>

          {/* Download CV CTA */}
          <TactileButton
            href={PROFILE.cvPaths[lang]}
            download
            variant="primary"
            className="!rounded-full !px-3 !py-1.5 text-xs sm:!px-3.5"
          >
            <DownloadSimple size={14} weight="bold" />
            <span className="hidden xs:inline sm:inline">
              {lang === 'vi' ? 'Tải CV' : 'Resume'}
            </span>
          </TactileButton>
        </div>
      </div>
    </header>
  );
}
