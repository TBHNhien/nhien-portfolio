import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Brain,
  Code,
  Database,
  HardDrives,
} from '@phosphor-icons/react';
import { Lang, SKILL_GROUPS, SkillGroup, UI_COPY } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface SkillsMatrixSectionProps {
  lang: Lang;
}

const GROUP_ICONS: Record<SkillGroup['id'], typeof Code> = {
  backend: Code,
  'frontend-ai': Brain,
  'database-devops': Database,
  'infra-hardware': HardDrives,
};

export function SkillsMatrixSection({ lang }: SkillsMatrixSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<'all' | SkillGroup['id']>('all');
  const t = UI_COPY[lang];

  const visibleGroups =
    filter === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === filter);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.skill-bar-fill',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.0,
            stagger: 0.04,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 76%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [filter]);

  return (
    <section id="skills" ref={sectionRef} className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 bottom-1/4 h-[460px] w-[460px] rounded-full bg-[#38BDF8]/8 blur-[140px] -z-10"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="font-[var(--font-mono)] text-xs sm:text-sm uppercase tracking-[0.22em] text-[#4ADE80] mb-3">
              {t.skills.eyebrow}
            </p>
            <h2 className="font-[var(--font-display)] font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white mb-4">
              {t.skills.title}
            </h2>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              {t.skills.subtitle}
            </p>
          </div>

          {/* Filter pills */}
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-[#22C55E] text-[#020617] shadow-[0_0_20px_-4px_rgba(34,197,94,0.7)]'
                  : 'glass-panel text-slate-300 hover:text-white hover:border-slate-600'
              }`}
            >
              {t.skills.filterAll}
            </button>
            {SKILL_GROUPS.map((g) => {
              const active = filter === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(g.id)}
                  className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#22C55E] text-[#020617] shadow-[0_0_20px_-4px_rgba(34,197,94,0.7)]'
                      : 'glass-panel text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                >
                  {g.title[lang].split('(')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills Cards */}
        <div
          className={`grid grid-cols-1 ${
            visibleGroups.length === 1 ? 'max-w-3xl' : 'md:grid-cols-2'
          } gap-6`}
        >
          {visibleGroups.map((group) => {
            const Icon = GROUP_ICONS[group.id];
            return (
              <div
                key={group.id}
                className="glass-panel glass-panel-hover rounded-3xl p-6 sm:p-7"
              >
                <div className="flex items-start gap-3.5 mb-6">
                  <div className="h-11 w-11 rounded-2xl bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center text-[#4ADE80] shrink-0">
                    <Icon size={22} weight="duotone" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-[var(--font-display)] font-bold text-lg sm:text-xl text-white">
                      {group.title[lang]}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      {group.subtitle[lang]}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {group.items.map((skill) => (
                    <div key={skill.name}>
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <span className="font-medium text-sm text-slate-100">
                          {skill.name}
                        </span>
                        <span className="font-[var(--font-mono)] text-xs text-[#4ADE80]">
                          {skill.level}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                        <div
                          className="skill-bar-fill h-full rounded-full origin-left bg-gradient-to-r from-[#22C55E] to-[#38BDF8]"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                      {skill.note && (
                        <div className="font-[var(--font-mono)] text-[11px] text-slate-400 mt-1">
                          {skill.note[lang]}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
