import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { BookStage } from './components/BookStage';
import { buildBookSpreads } from './components/BookSpreads';
import { BookTopBar } from './components/BookTopBar';
import { MobileBookView } from './components/MobileBookView';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { StudioBackdrop } from './components/StudioBackdrop';
import { TOTAL_LEAVES, TOTAL_SPREADS } from './data/bookChapters';
import { Lang, ProjectItem, SkillGroup } from './data/portfolioData';
import { Theme } from './types/theme';

const THEME_STORAGE_KEY = 'nhien-portfolio-book-theme';

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light'; // Bright sunlit studio theme by default
}

export function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [skillFilter, setSkillFilter] = useState<'all' | SkillGroup['id']>('all');
  const [scrollProgress, setScrollProgress] = useState(0); // 0..1
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Sync light/dark class on <html> and persist user choice
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  // Preload key visual assets so Cover portrait & Project modals never flash blank
  useEffect(() => {
    const assets = [
      '/images/studio-bg-light.jpg',
      '/images/studio-bg-dark.jpg',
      '/images/portrait.jpeg',
      '/images/chapter-hardware-software.jpg',
      '/images/project-mebihr.jpg',
      '/images/project-bod-crm.jpg',
      '/images/project-retail-infra.jpg',
      '/images/project-homelab.jpg',
    ];
    assets.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Smooth inertial scrolling via Lenis mapped continuously to 3D page turns
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: prefersReduced ? 0.1 : 1.05,
      smoothWheel: !prefersReduced,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const updateFromWindow = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(ratio);
    };

    lenis.on('scroll', ({ scroll, limit }: { scroll: number; limit: number }) => {
      if (limit > 0) {
        setScrollProgress(Math.max(0, Math.min(1, scroll / limit)));
      } else {
        updateFromWindow();
      }
    });
    window.addEventListener('scroll', updateFromWindow, { passive: true });
    window.addEventListener('resize', updateFromWindow, { passive: true });
    updateFromWindow();

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateFromWindow);
      window.removeEventListener('resize', updateFromWindow);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const bookProgress = scrollProgress * TOTAL_LEAVES; // Continuous 0..6
  const activeSpread = Math.min(TOTAL_SPREADS - 1, Math.max(0, Math.round(bookProgress)));

  const setImmediateProgress = useCallback((nextBookProgress: number) => {
    const clampedBook = Math.max(0, Math.min(TOTAL_LEAVES, nextBookProgress));
    const ratio = clampedBook / TOTAL_LEAVES;
    setScrollProgress(ratio);

    if (window.innerWidth >= 1024) {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = ratio * maxScroll;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate: true });
      } else {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    }
  }, []);

  const jumpToSpread = useCallback((spreadIndex: number) => {
    const targetIdx = Math.max(0, Math.min(TOTAL_SPREADS - 1, spreadIndex));
    const isDesktop = window.innerWidth >= 1024;

    if (isDesktop) {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = (targetIdx / TOTAL_LEAVES) * maxScroll;
      if (lenisRef.current) {
        // Organic human-hand page turn curve: gentle corner lift -> confident sweep -> airy paper settle
        lenisRef.current.scrollTo(targetY, {
          duration: 1.18,
          easing: (t: number) =>
            t < 0.5
              ? 2.2 * t * t * (1.2 - 0.4 * t)
              : 1 - Math.pow(-2 * t + 2, 3.2) / 2,
        });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }

    const mobileEl = document.getElementById(`mobile-spread-${targetIdx}`);
    if (mobileEl) {
      mobileEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Keyboard navigation (Left/Right arrows turn pages cleanly on desktop)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject) return;
      if (window.innerWidth < 1024) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        jumpToSpread(activeSpread + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpToSpread(activeSpread - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSpread, jumpToSpread, selectedProject]);

  const spreads = useMemo(
    () =>
      buildBookSpreads({
        lang,
        skillFilter,
        onChangeSkillFilter: setSkillFilter,
        onJumpToSpread: jumpToSpread,
        onSelectProject: setSelectedProject,
      }),
    [lang, skillFilter, jumpToSpread]
  );

  return (
    <div data-theme={theme} className="relative min-h-screen">
      {/* Bright Light / Midnight Dark Hardware + Software Studio Desk Backdrop */}
      <StudioBackdrop theme={theme} scrollProgress={scrollProgress} />

      {/* Top Glass Bar with Light/Dark Switcher, VI/EN Toggle & Progress */}
      <BookTopBar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        activeSpread={activeSpread}
        scrollProgress={scrollProgress}
        onJumpToSpread={jumpToSpread}
      />

      {/* Desktop 3D Scroll-Driven & Click-Drag Open-Book Experience */}
      <BookStage
        lang={lang}
        spreads={spreads}
        bookProgress={bookProgress}
        activeSpread={activeSpread}
        onJumpToSpread={jumpToSpread}
        onDragProgress={setImmediateProgress}
      />

      {/* Mobile & Tablet Responsive Book Folio Stack */}
      <MobileBookView
        lang={lang}
        spreads={spreads}
        onJumpToSpread={jumpToSpread}
      />

      {/* Accessible Project Architecture Deep-Dive Modal */}
      <ProjectDetailModal
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default App;
