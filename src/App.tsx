import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lang } from './data/portfolioData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ImpactBentoSection } from './components/ImpactBentoSection';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { TimelineSection } from './components/TimelineSection';
import { SkillsMatrixSection } from './components/SkillsMatrixSection';
import { ContactSection } from './components/ContactSection';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['hero', 'impact', 'projects', 'experience', 'skills', 'contact'];

export default function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Sync HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Smooth inertial Lenis scroll synchronized with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on('scroll', () => {
        ScrollTrigger.update();
      });

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    // Track global scroll progress & instant active chapter with zero lag
    const updateProgress = () => {
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const prog = docHeight > 0 ? scrollY / docHeight : 0;
      setScrollProgress(prog);

      if (docHeight > 0 && scrollY >= docHeight - 64) {
        setActiveSection('contact');
        return;
      }

      const probeLine = scrollY + window.innerHeight * 0.35;
      let current = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeLine) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    // Refresh ScrollTrigger once fonts settle
    document.fonts?.ready?.then(() => ScrollTrigger.refresh());

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-[#F8FAFC] relative">
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
      />

      <main>
        <HeroSection lang={lang} hasHeroBackdrop />
        <ImpactBentoSection lang={lang} />
        <ProjectsShowcase lang={lang} />
        <TimelineSection lang={lang} />
        <SkillsMatrixSection lang={lang} />
        <ContactSection lang={lang} />
      </main>
    </div>
  );
}
