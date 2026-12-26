import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  CheckCircle,
  Stack,
  Sparkle,
  X,
} from '@phosphor-icons/react';
import { Lang, ProjectItem, PROJECTS, UI_COPY } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsShowcaseProps {
  lang: Lang;
}

const PROJECT_IMAGES: Record<ProjectItem['id'], string> = {
  mebihr: '/images/project-mebihr.jpg',
  'bod-crm': '/images/project-bod-crm.jpg',
  'apollo-ptx': '/images/project-retail-infra.jpg',
  'ecommerce-homelab': '/images/project-homelab.jpg',
};

export function ProjectsShowcase({ lang }: ProjectsShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // Track active project chapter as user scrolls through cards
      PROJECTS.forEach((proj, idx) => {
        const el = document.getElementById(`project-card-${proj.id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveIdx(idx),
          onEnterBack: () => setActiveIdx(idx),
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.project-story-card').forEach((card) => {
          gsap.from(card, {
            y: 48,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              once: true,
            },
          });
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  // Close modal with Esc key & lock background scroll
  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  const activeProject = PROJECTS[activeIdx] ?? PROJECTS[0];

  const jumpToProject = (idx: number) => {
    setActiveIdx(idx);
    const el = document.getElementById(`project-card-${PROJECTS[idx].id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section id="projects" ref={sectionRef} className="relative py-24 sm:py-32">
      {/* Subtle section background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-0 h-[520px] w-[520px] rounded-full bg-[#22C55E]/7 blur-[140px] -z-10"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-14 sm:mb-16">
          <p className="font-[var(--font-mono)] text-xs sm:text-sm uppercase tracking-[0.22em] text-[#4ADE80] mb-3">
            {t.projects.eyebrow}
          </p>
          <h2 className="font-[var(--font-display)] font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white mb-4">
            {t.projects.title}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {t.projects.subtitle}
          </p>
        </div>

        {/* Sticky Showcase Layout (Desktop) + Stacked Cards (Mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Sticky Visual Stage (Desktop Only) */}
          <div className="hidden lg:block lg:col-span-6 sticky top-28">
            <div className="glass-panel rounded-3xl p-4 shadow-[0_36px_90px_-30px_rgba(0,0,0,0.9)] overflow-hidden">
              {/* Top Stage HUD */}
              <div className="flex items-center justify-between px-2 pb-3 mb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-colors duration-300"
                    style={{ backgroundColor: activeProject.accentColor }}
                  />
                  <span className="font-[var(--font-mono)] text-xs text-slate-300 font-medium">
                    0{activeIdx + 1} / 0{PROJECTS.length} · {activeProject.category[lang]}
                  </span>
                </div>
                <span className="font-[var(--font-mono)] text-[11px] text-slate-400">
                  {activeProject.period[lang]}
                </span>
              </div>

              {/* Crossfading 16:9 Studio Visual Frame */}
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#020617] border border-slate-800/80">
                {PROJECTS.map((proj, idx) => {
                  const isCurrent = idx === activeIdx;
                  return (
                    <img
                      key={proj.id}
                      src={PROJECT_IMAGES[proj.id]}
                      alt={proj.title[lang]}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                        isCurrent
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    />
                  );
                })}

                {/* Legible bottom gradient overlay */}
                <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#020617] via-[#020617]/75 to-transparent pointer-events-none" />

                {/* Floating live metrics strip on stage */}
                <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2.5">
                  {activeProject.metrics.map((m, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[#020617]/85 backdrop-blur-md border border-slate-700/70 px-3 py-2"
                    >
                      <div className="font-[var(--font-mono)] text-[10px] uppercase tracking-wider text-slate-400">
                        {m.label[lang]}
                      </div>
                      <div className="font-[var(--font-mono)] text-xs font-semibold text-white mt-0.5 truncate">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom chapter switcher pills */}
              <div className="mt-4 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  {PROJECTS.map((proj, idx) => {
                    const isCurrent = idx === activeIdx;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => jumpToProject(idx)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          isCurrent
                            ? 'w-10 bg-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.8)]'
                            : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                        }`}
                        aria-label={`View project 0${idx + 1}: ${proj.title[lang]}`}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(activeProject)}
                  className="inline-flex items-center gap-1.5 text-xs font-[var(--font-mono)] font-semibold text-[#4ADE80] hover:text-white transition-colors"
                >
                  <Stack size={15} weight="duotone" aria-hidden="true" />
                  <span>{t.projects.inspectBtn}</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Scrollable Project Story Cards */}
          <div className="lg:col-span-6 flex flex-col gap-8 lg:gap-14">
            {PROJECTS.map((proj, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <article
                  key={proj.id}
                  id={`project-card-${proj.id}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`project-story-card rounded-3xl p-6 sm:p-8 transition-all duration-300 ${
                    isCurrent
                      ? 'glass-panel border-[#22C55E]/45 shadow-[0_24px_60px_-24px_rgba(34,197,94,0.22)]'
                      : 'glass-panel opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Mobile inline visual */}
                  <div className="lg:hidden relative aspect-[16/9] w-full rounded-2xl overflow-hidden mb-5 border border-slate-800 bg-[#020617]">
                    <img
                      src={PROJECT_IMAGES[proj.id]}
                      alt={proj.title[lang]}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Card meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-2 font-[var(--font-mono)] text-xs font-semibold text-[#4ADE80]">
                      <span>0{idx + 1}</span>
                      <span className="text-slate-600">/</span>
                      <span className="text-slate-300">{proj.category[lang]}</span>
                    </span>
                    <span className="font-[var(--font-mono)] text-xs px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-300">
                      {proj.period[lang]}
                    </span>
                  </div>

                  <h3 className="font-[var(--font-display)] font-bold text-2xl sm:text-[1.65rem] text-white leading-snug mb-1.5">
                    {proj.title[lang]}
                  </h3>
                  <p className="font-[var(--font-mono)] text-xs text-[#38BDF8] mb-4">
                    {proj.role[lang]}
                  </p>

                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-5">
                    {proj.summary[lang]}
                  </p>

                  {/* Key engineering bullets */}
                  <ul className="space-y-2.5 mb-6">
                    {proj.highlights[lang].map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                        <CheckCircle
                          size={18}
                          weight="duotone"
                          className="text-[#22C55E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Tech stack badges */}
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {proj.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-[var(--font-mono)] text-[11px] px-2.5 py-1 rounded-md bg-[#020617]/80 border border-slate-800 text-slate-200 whitespace-nowrap"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Action button */}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(proj)}
                    className="group inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-slate-900/90 border border-slate-700/90 text-sm font-semibold text-slate-100 hover:border-[#22C55E]/60 hover:text-[#4ADE80] transition-colors"
                  >
                    <Sparkle size={16} weight="duotone" aria-hidden="true" />
                    <span>{t.projects.inspectBtn}</span>
                    <ArrowUpRight
                      size={16}
                      weight="bold"
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Case Study Deep-Dive Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#020617]/82 backdrop-blur-md"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="glass-panel rounded-3xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-[var(--font-mono)] text-xs text-[#4ADE80] mb-1">
                  {selectedProject.category[lang]} · {selectedProject.period[lang]}
                </p>
                <h3
                  id="modal-project-title"
                  className="font-[var(--font-display)] font-bold text-2xl text-white"
                >
                  {selectedProject.title[lang]}
                </h3>
                <p className="font-[var(--font-mono)] text-xs text-[#38BDF8] mt-1">
                  {selectedProject.role[lang]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="inline-flex items-center justify-center h-11 w-11 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 shrink-0"
                aria-label={t.projects.closeBtn}
              >
                <X size={20} />
              </button>
            </div>

            <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-800 mb-6 bg-[#020617]">
              <img
                src={PROJECT_IMAGES[selectedProject.id]}
                alt={selectedProject.title[lang]}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {selectedProject.metrics.map((m, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5"
                >
                  <div className="font-[var(--font-mono)] text-[11px] text-slate-400">
                    {m.label[lang]}
                  </div>
                  <div className="font-[var(--font-mono)] text-sm font-semibold text-white mt-0.5">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <h4 className="font-[var(--font-display)] font-semibold text-base text-white mb-3">
              {t.projects.highlightsTitle}
            </h4>
            <ul className="space-y-3 mb-6">
              {selectedProject.highlights[lang].map((line, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                  <CheckCircle
                    size={18}
                    weight="duotone"
                    className="text-[#22C55E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <h4 className="font-[var(--font-display)] font-semibold text-base text-white mb-3">
              {t.projects.stackTitle}
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedProject.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-[var(--font-mono)] text-xs px-3 py-1.5 rounded-lg bg-[#020617] border border-slate-800 text-[#4ADE80]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
