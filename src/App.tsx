import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const Book3D = lazy(() => import('./components/Book3D'));

// The WebGL book needs a desktop-size screen, motion allowed and a GPU; ?book=html keeps the HTML book for comparison
function canUse3D() {
  return (
    window.innerWidth >= 1024 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    new URLSearchParams(window.location.search).get('book') !== 'html' &&
    !!document.createElement('canvas').getContext('webgl2')
  );
}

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
  const [use3D] = useState(canUse3D);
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

  // Reduced motion: swap whole spreads instead of bending pages
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The desktop book has one extra stop at each end where it lies shut: -1 = front cover, 7 = back cover
  const coverStops = window.innerWidth >= 1024 ? 1 : 0;
  const rawProgress = scrollProgress * (TOTAL_LEAVES + 2 * coverStops) - coverStops;
  const bookProgress = prefersReduced ? Math.round(rawProgress) : rawProgress; // Continuous -1..7
  const restIndex = Math.round(bookProgress);
  const activeSpread = Math.min(TOTAL_SPREADS - 1, Math.max(0, restIndex));

  const setImmediateProgress = useCallback((nextBookProgress: number) => {
    if (window.innerWidth >= 1024) {
      const clampedBook = Math.max(-1, Math.min(TOTAL_LEAVES + 1, nextBookProgress));
      const ratio = (clampedBook + 1) / (TOTAL_LEAVES + 2);
      setScrollProgress(ratio);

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
    const isDesktop = window.innerWidth >= 1024;

    if (isDesktop) {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const stop = Math.max(-1, Math.min(TOTAL_LEAVES + 1, spreadIndex));
      const targetY = ((stop + 1) / (TOTAL_LEAVES + 2)) * maxScroll;
      if (lenisRef.current) {
        // Gentle corner lift -> confident sweep -> soft settle; must stay monotonic or the page jerks back
        lenisRef.current.scrollTo(targetY, {
          duration: 1.18,
          easing: (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t),
        });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }

    const targetIdx = Math.max(0, Math.min(TOTAL_SPREADS - 1, spreadIndex));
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
        jumpToSpread(restIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpToSpread(restIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [restIndex, jumpToSpread, selectedProject]);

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
      <StudioBackdrop theme={theme} />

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
      {use3D ? (
        <Suspense fallback={<div className="hidden lg:block" style={{ height: '860vh' }} />}>
          <Book3D
            lang={lang}
            theme={theme}
            spreads={spreads}
            bookProgress={bookProgress}
            onJumpToSpread={jumpToSpread}
            onDragProgress={setImmediateProgress}
          />
        </Suspense>
      ) : (
        <BookStage
          lang={lang}
          spreads={spreads}
          bookProgress={bookProgress}
          activeSpread={activeSpread}
          onJumpToSpread={jumpToSpread}
          onDragProgress={setImmediateProgress}
        />
      )}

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
