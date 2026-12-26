import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Briefcase,
  CheckCircle,
  GraduationCap,
  MapPin,
  Medal,
} from '@phosphor-icons/react';
import {
  Lang,
  PROFILE,
  SOFT_STRENGTHS,
  TIMELINE,
  UI_COPY,
} from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface TimelineSectionProps {
  lang: Lang;
}

export function TimelineSection({ lang }: TimelineSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Scrub-driven glowing vertical timeline spine
        if (spineRef.current) {
          gsap.fromTo(
            spineRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.timeline-container',
                start: 'top 72%',
                end: 'bottom 68%',
                scrub: 0.6,
              },
            }
          );
        }

        // Slide-reveal timeline items on scroll
        gsap.utils.toArray<HTMLElement>('.timeline-entry').forEach((entry) => {
          gsap.from(entry, {
            x: 32,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: entry,
              start: 'top 82%',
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

  return (
    <section id="experience" ref={sectionRef} className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-14 sm:mb-16">
          <p className="font-[var(--font-mono)] text-xs sm:text-sm uppercase tracking-[0.22em] text-[#4ADE80] mb-3">
            {t.experience.eyebrow}
          </p>
          <h2 className="font-[var(--font-display)] font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white mb-4">
            {t.experience.title}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {t.experience.subtitle}
          </p>
        </div>

        {/* Scroll-Drawn Timeline */}
        <div className="timeline-container relative pl-8 sm:pl-12 space-y-8 mb-14">
          {/* Background static track */}
          <div
            aria-hidden="true"
            className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-[2px] bg-slate-800"
          />
          {/* Animated scrubbed progress spine */}
          <div
            ref={spineRef}
            aria-hidden="true"
            className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-[2px] origin-top bg-gradient-to-b from-[#22C55E] via-[#4ADE80] to-[#38BDF8] shadow-[0_0_16px_rgba(34,197,94,0.75)]"
          />

          {TIMELINE.map((item, idx) => (
            <div key={item.id} className="timeline-entry relative">
              {/* Glowing milestone dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-8 sm:-left-12 top-7 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 ${
                  idx === 0
                    ? 'bg-[#020617] border-[#22C55E] text-[#4ADE80] shadow-[0_0_20px_rgba(34,197,94,0.7)]'
                    : 'bg-[#020617] border-[#38BDF8]/80 text-[#38BDF8]'
                }`}
              >
                <Briefcase size={14} weight="bold" />
              </span>

              <div className="glass-panel glass-panel-hover rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-[var(--font-mono)] text-xs font-semibold px-3 py-1 rounded-full bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/35">
                      {item.period[lang]}
                    </span>
                    <span className="font-[var(--font-mono)] text-xs px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                      {item.badge[lang]}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs text-slate-400">
                    <MapPin size={14} className="text-[#38BDF8]" aria-hidden="true" />
                    {item.location[lang]}
                  </span>
                </div>

                <h3 className="font-[var(--font-display)] font-bold text-xl sm:text-2xl text-white mb-1">
                  {item.role[lang]}
                </h3>
                <p className="text-sm text-[#38BDF8] font-medium mb-4">
                  {item.subtitle[lang]}
                </p>

                <ul className="space-y-2.5 mb-5">
                  {item.bullets[lang].map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-300 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#22C55E] shrink-0"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-[var(--font-mono)] text-[11px] px-2.5 py-1 rounded-md bg-[#020617]/80 border border-slate-800 text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Education & Soft Strengths */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel glass-panel-hover rounded-3xl p-7">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-11 w-11 rounded-2xl bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center text-[#4ADE80]">
                <GraduationCap size={23} weight="duotone" aria-hidden="true" />
              </div>
              <h3 className="font-[var(--font-display)] font-bold text-xl text-white">
                {t.experience.educationTitle}
              </h3>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-[#020617]/75 border border-slate-800 p-4">
                <div className="font-[var(--font-mono)] text-xs text-[#4ADE80] mb-1">
                  {PROFILE.education.period} · GPA {PROFILE.education.gpa}
                </div>
                <div className="font-[var(--font-display)] font-bold text-base text-white">
                  {PROFILE.education.school[lang]}
                </div>
                <div className="text-sm text-slate-300 mt-1">
                  {PROFILE.education.degree[lang]}
                </div>
              </div>

              <div className="rounded-2xl bg-[#020617]/75 border border-slate-800 p-4 flex items-start gap-3">
                <Medal size={20} className="text-[#38BDF8] shrink-0 mt-0.5" weight="duotone" aria-hidden="true" />
                <div className="text-sm text-slate-300 leading-relaxed">
                  {PROFILE.education.english[lang]}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 glass-panel glass-panel-hover rounded-3xl p-7">
            <h3 className="font-[var(--font-display)] font-bold text-xl text-white mb-5">
              {t.experience.strengthsTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SOFT_STRENGTHS[lang].map((item, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-[#020617]/70 border border-slate-800/90 p-4 flex items-start gap-3"
                >
                  <CheckCircle
                    size={20}
                    weight="duotone"
                    className="text-[#22C55E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-slate-300 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
