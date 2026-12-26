import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  Cpu,
  DownloadSimple,
  EnvelopeSimple,
  GitBranch,
  MapPin,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react';
import { Lang, PROFILE, UI_COPY } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  lang: Lang;
  hasHeroBackdrop: boolean;
}

export function HeroSection({ lang, hasHeroBackdrop }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Entrance stagger
        gsap.from('.hero-reveal', {
          y: 36,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'expo.out',
          clearProps: 'transform',
        });

        // Subtle background parallax on scroll
        if (bgRef.current && sectionRef.current) {
          gsap.to(bgRef.current, {
            yPercent: 16,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }

        // Subtle card elevation parallax
        if (cardRef.current && sectionRef.current) {
          gsap.to(cardRef.current, {
            y: -32,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        }
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  // Gentle interactive 3D pointer tilt on the profile card
  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  };

  const handleCardLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden"
    >
      {/* Parallax atmospheric background */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 will-change-transform"
      >
        {hasHeroBackdrop && (
          <img
            src="/images/hero-backdrop.jpg"
            alt=""
            className="w-full h-full object-cover opacity-35 mix-blend-screen"
          />
        )}
        <div className="absolute inset-0 bg-engineering-grid opacity-75" />
        {/* Volumetric studio glows */}
        <div className="absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full bg-[#22C55E]/12 blur-[130px]" />
        <div className="absolute bottom-0 right-1/6 h-[460px] w-[460px] rounded-full bg-[#38BDF8]/12 blur-[130px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/30 via-[#020617]/55 to-[#020617]" />
      </div>

      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left editorial column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Live availability pill */}
            <div className="hero-reveal inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/30 mb-6">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#22C55E]" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#22C55E]" />
              </span>
              <span className="font-[var(--font-mono)] text-xs text-[#4ADE80] font-medium tracking-wide">
                {t.hero.status}
              </span>
            </div>

            <p className="hero-reveal font-[var(--font-mono)] text-xs sm:text-sm uppercase tracking-[0.22em] text-slate-400 mb-3">
              {t.hero.eyebrow}
            </p>

            <h1 className="hero-reveal font-[var(--font-display)] font-bold text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.08] tracking-tight text-gradient-hero mb-4">
              {PROFILE.fullName[lang]}
            </h1>

            <p className="hero-reveal font-[var(--font-mono)] text-sm sm:text-base text-[#38BDF8] font-medium mb-6">
              {PROFILE.role[lang]}
            </p>

            <p className="hero-reveal text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-8">
              {PROFILE.heroTagline[lang]}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-reveal flex flex-wrap items-center gap-3.5 mb-10">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2.5 min-h-[48px] px-6 rounded-xl bg-[#22C55E] text-[#020617] font-semibold text-sm sm:text-base hover:bg-[#4ADE80] transition-all duration-200 shadow-[0_0_32px_-8px_rgba(34,197,94,0.75)]"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight
                  size={18}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </a>

              <a
                href={PROFILE.cvPaths[lang]}
                download
                className="inline-flex items-center gap-2.5 min-h-[48px] px-5 rounded-xl glass-panel text-slate-100 font-semibold text-sm sm:text-base hover:border-[#22C55E]/50 hover:text-[#4ADE80] transition-colors"
              >
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                <span>{t.hero.ctaSecondary}</span>
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border border-slate-700/80 text-slate-300 font-medium text-sm sm:text-base hover:border-slate-500 hover:text-white transition-colors"
              >
                <EnvelopeSimple size={18} aria-hidden="true" />
                <span>{t.hero.ctaContact}</span>
              </a>
            </div>

            {/* Technical identity metadata */}
            <div className="hero-reveal flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-slate-400 font-[var(--font-mono)]">
              <span className="inline-flex items-center gap-2">
                <MapPin size={16} className="text-[#22C55E]" aria-hidden="true" />
                {PROFILE.location[lang]}
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#38BDF8]" aria-hidden="true" />
                {t.hero.liveNode}
              </span>
            </div>
          </div>

          {/* Right studio profile card */}
          <div ref={cardRef} className="lg:col-span-5 hero-reveal">
            <div
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              className="relative glass-panel rounded-3xl p-6 sm:p-7 transition-transform duration-300 ease-out shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]"
            >
              {/* Top terminal bar */}
              <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-700/60">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80 shrink-0" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80 shrink-0" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E] shrink-0" />
                  <span className="ml-1.5 font-[var(--font-mono)] text-xs text-slate-400 truncate">
                    nhien-home-vps :: profile.ts
                  </span>
                </div>
                <span className="font-[var(--font-mono)] text-[11px] px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/30 whitespace-nowrap shrink-0">
                  GPA 3.64
                </span>
              </div>

              {/* Portrait + Identity header */}
              <div className="flex items-center gap-4 sm:gap-5 mb-6">
                <div className="relative shrink-0">
                  <div className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl p-[2px] bg-gradient-to-br from-[#22C55E] via-[#38BDF8] to-slate-700 shadow-[0_0_28px_-6px_rgba(34,197,94,0.5)]">
                    <div className="h-full w-full rounded-[14px] overflow-hidden bg-slate-900 relative">
                      <img
                        src={PROFILE.avatarPath}
                        alt={PROFILE.fullName[lang]}
                        className="h-full w-full object-cover object-top brightness-95 contrast-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 ring-1 ring-inset ring-white/15 rounded-[14px] bg-gradient-to-t from-[#020617]/35 via-transparent to-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-xs font-[var(--font-mono)] text-[#4ADE80] mb-1 whitespace-nowrap">
                    <Sparkle size={14} weight="fill" aria-hidden="true" />
                    <span>HUTECH · Distinction</span>
                  </div>
                  <h2 className="font-[var(--font-display)] font-bold text-lg sm:text-xl text-white leading-tight">
                    {PROFILE.fullName[lang]}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                    C# / ASP.NET Core · PHP · React 19 · Next.js
                  </p>
                  <p className="font-[var(--font-mono)] text-[11px] text-slate-400 mt-1">
                    github.com/{PROFILE.handle}
                  </p>
                </div>
              </div>

              {/* Live system readout */}
              <div className="rounded-2xl bg-[#020617]/75 border border-slate-800/90 p-4 font-[var(--font-mono)] text-xs space-y-2 mb-5">
                <div className="flex items-center justify-between text-slate-400">
                  <span>// core_architecture</span>
                  <span className="text-[#4ADE80]">● READY</span>
                </div>
                <div className="text-slate-200 leading-relaxed">
                  <span className="text-[#38BDF8]">const</span> engineer = &#123;
                  <div className="pl-4 text-slate-300">
                    backend: <span className="text-[#4ADE80]">&apos;.NET Core CQRS, PHP, SQL/Redis&apos;</span>,
                    <br />
                    frontend: <span className="text-[#4ADE80]">&apos;React 19, Next.js, TypeScript&apos;</span>,
                    <br />
                    ai: <span className="text-[#4ADE80]">&apos;Azure OpenAI, RAG, AI Sales&apos;</span>,
                    <br />
                    infra: <span className="text-[#4ADE80]">&apos;Ubuntu VPS, Docker, SSL VPN&apos;</span>,
                  </div>
                  &#125;;
                </div>
              </div>

              {/* Quick capability badges */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3.5 py-2.5 flex items-center gap-2.5">
                  <Cpu size={18} className="text-[#22C55E] shrink-0" weight="duotone" aria-hidden="true" />
                  <div className="leading-tight">
                    <div className="text-xs font-semibold text-white">Full-Stack + AI</div>
                    <div className="text-[11px] text-slate-400">MebiHR · BOD · CRM</div>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3.5 py-2.5 flex items-center gap-2.5">
                  <GitBranch size={18} className="text-[#38BDF8] shrink-0" weight="duotone" aria-hidden="true" />
                  <div className="leading-tight">
                    <div className="text-xs font-semibold text-white">DevOps &amp; Infra</div>
                    <div className="text-[11px] text-slate-400">Linux · Docker · CI/CD</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll down indicator */}
        <div className="hero-reveal mt-16 lg:mt-20 flex justify-center">
          <a
            href="#impact"
            className="group inline-flex flex-col items-center gap-2 text-xs font-[var(--font-mono)] text-slate-400 hover:text-[#4ADE80] transition-colors"
          >
            <span>{t.hero.scrollHint}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/80 group-hover:border-[#22C55E]/60 transition-colors">
              <ArrowDown size={15} className="animate-bounce" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
