import { useEffect, useState } from 'react';
import {
  DownloadSimple,
  List,
  X,
  TerminalWindow,
  GlobeSimple,
} from '@phosphor-icons/react';
import { Lang, PROFILE, UI_COPY } from '../data/portfolioData';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  activeSection: string;
  scrollProgress: number;
}

const NAV_ITEMS = [
  { id: 'hero', key: 'about' as const, num: '01' },
  { id: 'impact', key: 'about' as const, num: '02', hiddenInTopNav: true },
  { id: 'projects', key: 'projects' as const, num: '03' },
  { id: 'experience', key: 'experience' as const, num: '04' },
  { id: 'skills', key: 'skills' as const, num: '05' },
  { id: 'contact', key: 'contact' as const, num: '06' },
];

export function Navbar({
  lang,
  onToggleLang,
  activeSection,
  scrollProgress,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_COPY[lang];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Continuous top reading progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-slate-900/60 pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-[#22C55E] via-[#4ADE80] to-[#38BDF8] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
        />
      </div>

      {/* Main sticky glass navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'py-3 bg-[#020617]/88 backdrop-blur-xl border-b border-slate-800/80 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.9)]'
            : 'py-4 bg-[#020617]/55 backdrop-blur-md border-b border-slate-800/30'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand mark */}
          <button
            type="button"
            onClick={() => scrollTo('hero')}
            className="group flex items-center gap-3 text-left min-h-[44px]"
            aria-label="Back to top"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#22C55E]/20 to-[#38BDF8]/15 border border-[#22C55E]/40 text-[#4ADE80] group-hover:border-[#4ADE80] transition-colors">
              <TerminalWindow size={20} weight="duotone" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-[var(--font-display)] font-bold text-sm sm:text-base tracking-tight text-slate-50">
                HAO NHIEN
              </span>
              <span className="font-[var(--font-mono)] text-[11px] text-slate-400">
                .NET · Full-Stack · AI
              </span>
            </span>
          </button>

          {/* Desktop nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full bg-slate-900/70 border border-slate-800/80 px-2 py-1.5 backdrop-blur-md"
          >
            {NAV_ITEMS.filter((i) => !i.hiddenInTopNav).map((item) => {
              const isActive =
                activeSection === item.id ||
                (item.id === 'hero' && activeSection === 'impact');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/35'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  {t.nav[item.key]}
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-slate-900/80 border border-slate-700/80 text-xs font-[var(--font-mono)] font-semibold text-slate-200 hover:border-[#22C55E]/60 hover:text-[#4ADE80] transition-colors"
              aria-label={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
            >
              <GlobeSimple size={15} weight="duotone" aria-hidden="true" />
              <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            <a
              href={PROFILE.cvPaths[lang]}
              download
              className="hidden sm:inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg bg-[#22C55E] text-[#020617] font-semibold text-sm hover:bg-[#4ADE80] transition-colors shadow-[0_0_24px_-6px_rgba(34,197,94,0.6)]"
            >
              <DownloadSimple size={17} weight="bold" aria-hidden="true" />
              <span>{t.nav.downloadCv}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-200 hover:text-white"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden mt-3 mx-4 rounded-2xl glass-panel p-4 flex flex-col gap-1.5 shadow-2xl">
            {NAV_ITEMS.filter((i) => !i.hiddenInTopNav).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between transition-colors ${
                  activeSection === item.id
                    ? 'bg-[#22C55E]/15 text-[#4ADE80]'
                    : 'text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <span>{t.nav[item.key]}</span>
                <span className="font-[var(--font-mono)] text-xs text-slate-500">
                  {item.num}
                </span>
              </button>
            ))}
            <a
              href={PROFILE.cvPaths[lang]}
              download
              className="mt-2 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#22C55E] text-[#020617] font-semibold text-sm"
            >
              <DownloadSimple size={18} weight="bold" aria-hidden="true" />
              <span>{t.nav.downloadCv} (PDF)</span>
            </a>
          </div>
        )}
      </header>

      {/* Right-edge floating chapter waypoints (Desktop XL+) */}
      <aside
        aria-label="Section waypoints"
        className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="group flex items-center gap-2.5 py-1"
              aria-label={`Jump to section ${item.num}`}
            >
              <span
                className={`font-[var(--font-mono)] text-[11px] transition-all duration-200 ${
                  isActive
                    ? 'opacity-100 text-[#4ADE80] translate-x-0'
                    : 'opacity-0 group-hover:opacity-80 text-slate-400 translate-x-1'
                }`}
              >
                {item.num}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 h-2 bg-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.8)]'
                    : 'w-2 h-2 bg-slate-600 group-hover:bg-slate-400'
                }`}
              />
            </button>
          );
        })}
      </aside>
    </>
  );
}
