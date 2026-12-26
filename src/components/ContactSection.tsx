import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Check,
  Copy,
  DownloadSimple,
  EnvelopeSimple,
  GithubLogo,
  MapPin,
  Phone,
} from '@phosphor-icons/react';
import { Lang, PROFILE, UI_COPY } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  lang: Lang;
}

export function ContactSection({ lang }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.contact-reveal', {
          y: 36,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const copyText = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="relative pt-24 pb-16 sm:pt-32 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="contact-reveal glass-panel rounded-[2rem] p-8 sm:p-12 lg:p-14 relative overflow-hidden border-[#22C55E]/25">
          {/* Ambient glow inside CTA panel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#22C55E]/15 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#38BDF8]/12 blur-[110px]"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="font-[var(--font-mono)] text-xs sm:text-sm uppercase tracking-[0.22em] text-[#4ADE80] mb-3">
                {t.contact.eyebrow}
              </p>
              <h2 className="font-[var(--font-display)] font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-tight tracking-tight text-white mb-4">
                {t.contact.title}
              </h2>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8 max-w-2xl">
                {t.contact.subtitle}
              </p>

              {/* Direct contact chips with 1-click copy */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => copyText(PROFILE.email, 'email')}
                  className="inline-flex items-center justify-between gap-3 min-h-[48px] px-4 rounded-xl bg-[#020617]/80 border border-slate-700/90 text-sm text-slate-100 hover:border-[#22C55E]/60 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <EnvelopeSimple size={18} className="text-[#4ADE80] shrink-0" aria-hidden="true" />
                    <span className="font-[var(--font-mono)] text-xs sm:text-sm truncate">
                      {PROFILE.email}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-xs text-[#4ADE80] shrink-0">
                    {copiedField === 'email' ? (
                      <>
                        <Check size={15} weight="bold" aria-hidden="true" />
                        <span>{t.contact.copied}</span>
                      </>
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => copyText(PROFILE.phone, 'phone')}
                  className="inline-flex items-center justify-between gap-3 min-h-[48px] px-4 rounded-xl bg-[#020617]/80 border border-slate-700/90 text-sm text-slate-100 hover:border-[#38BDF8]/60 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Phone size={18} className="text-[#38BDF8] shrink-0" aria-hidden="true" />
                    <span className="font-[var(--font-mono)] text-xs sm:text-sm">
                      {PROFILE.phone}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-xs text-[#38BDF8] shrink-0">
                    {copiedField === 'phone' ? (
                      <>
                        <Check size={15} weight="bold" aria-hidden="true" />
                        <span>{t.contact.copied}</span>
                      </>
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>

              <div className="inline-flex items-center gap-2 font-[var(--font-mono)] text-xs text-slate-400">
                <MapPin size={15} className="text-[#22C55E]" aria-hidden="true" />
                <span>{PROFILE.location[lang]}</span>
              </div>
            </div>

            {/* Right action panel */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <a
                href={`mailto:${PROFILE.email}?subject=Opportunity%20for%20Thai%20Bao%20Hao%20Nhien`}
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-6 rounded-xl bg-[#22C55E] text-[#020617] font-bold text-sm sm:text-base hover:bg-[#4ADE80] transition-colors shadow-[0_0_32px_-8px_rgba(34,197,94,0.8)]"
              >
                <EnvelopeSimple size={20} weight="bold" aria-hidden="true" />
                <span>{t.contact.sendEmail}</span>
              </a>

              <a
                href={PROFILE.cvPaths.vi}
                download
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-100 font-semibold text-sm hover:border-[#22C55E]/60 hover:text-[#4ADE80] transition-colors"
              >
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                <span>{t.contact.downloadVi}</span>
              </a>

              <a
                href={PROFILE.cvPaths.en}
                download
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-100 font-semibold text-sm hover:border-[#38BDF8]/60 hover:text-[#38BDF8] transition-colors"
              >
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                <span>{t.contact.downloadEn}</span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-xl border border-slate-700/80 text-slate-300 font-medium text-sm hover:border-slate-500 hover:text-white transition-colors"
              >
                <GithubLogo size={19} weight="duotone" aria-hidden="true" />
                <span>{t.contact.githubLabel} (@{PROFILE.handle})</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="font-[var(--font-mono)]">
            © {new Date().getFullYear()} {PROFILE.fullName[lang]}.
          </div>
          <div className="text-center sm:text-right font-[var(--font-mono)] text-[11px] text-slate-500">
            {t.contact.footerNote}
          </div>
        </footer>
      </div>
    </section>
  );
}
