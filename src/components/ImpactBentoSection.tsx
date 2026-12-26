import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Brain,
  Code,
  HardDrives,
  Handshake,
  ShieldCheck,
} from '@phosphor-icons/react';
import { HERO_METRICS, Lang, UI_COPY } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface ImpactBentoSectionProps {
  lang: Lang;
}

export function ImpactBentoSection({ lang }: ImpactBentoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Stagger metric cards & bento panels on scroll
        gsap.from('.impact-card', {
          y: 44,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        });

        // Animate numeric counters when entering viewport
        gsap.utils.toArray<HTMLElement>('.metric-counter').forEach((el) => {
          const target = parseFloat(el.dataset.target || '0');
          const decimals = parseInt(el.dataset.decimals || '0', 10);
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = decimals > 0 ? obj.val.toFixed(decimals) : Math.round(obj.val).toString();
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
    <section id="impact" ref={sectionRef} className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="max-w-3xl mb-14">
          <p className="font-[var(--font-mono)] text-xs sm:text-sm uppercase tracking-[0.22em] text-[#4ADE80] mb-3">
            {t.impact.eyebrow}
          </p>
          <h2 className="font-[var(--font-display)] font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white mb-4">
            {t.impact.title}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {t.impact.subtitle}
          </p>
        </div>

        {/* 4 Executive Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6">
          {HERO_METRICS.map((m, idx) => (
            <div
              key={idx}
              className="impact-card glass-panel glass-panel-hover rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
            >
              <div className="font-[var(--font-display)] font-bold text-3xl sm:text-4xl text-white tracking-tight">
                <span
                  className="metric-counter text-gradient-accent"
                  data-target={m.value}
                  data-decimals={m.decimals ?? 0}
                >
                  {m.decimals ? m.value.toFixed(m.decimals) : m.value}
                </span>
                <span className="text-slate-300 text-xl sm:text-2xl ml-0.5">
                  {m.suffix}
                </span>
              </div>
              <div className="mt-4">
                <div className="text-sm sm:text-base font-semibold text-slate-100">
                  {m.label[lang]}
                </div>
                <div className="font-[var(--font-mono)] text-[11px] text-slate-400 mt-1">
                  {m.detail[lang]}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Asymmetric Bento Capability Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Card 1: Full-Stack & AI */}
          <div className="impact-card md:col-span-7 glass-panel glass-panel-hover rounded-3xl p-7 relative overflow-hidden">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="h-12 w-12 rounded-2xl bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center text-[#4ADE80]">
                <Code size={24} weight="duotone" aria-hidden="true" />
              </div>
              <span className="font-[var(--font-mono)] text-xs px-3 py-1 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700">
                .NET Core · PHP · React 19 · Next.js
              </span>
            </div>
            <h3 className="font-[var(--font-display)] font-bold text-xl sm:text-2xl text-white mb-2.5">
              {lang === 'vi'
                ? 'Kiến trúc Phần mềm Doanh nghiệp & Tích hợp AI'
                : 'Enterprise Software Architecture & Applied AI'}
            </h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-5">
              {lang === 'vi'
                ? 'Thiết kế API chuẩn OOP/CQRS trên ASP.NET Core & PHP, tối ưu đa CSDL (MS SQL, PostgreSQL, MySQL, MongoDB, Redis), xây dựng giao diện React 19 / Next.js và tích hợp Azure OpenAI (RAG lọc CV, tạo đề test, AI Sales, rà soát lỗi hệ thống).'
                : 'Designing OOP/CQRS APIs in ASP.NET Core & PHP, optimizing multi-engine databases (MS SQL, PostgreSQL, MySQL, MongoDB, Redis), building React 19 / Next.js interfaces, and integrating Azure OpenAI (RAG CV screening, AI testing, AI Sales, system auditing).'}
            </p>
            <div className="flex flex-wrap gap-2">
              {['ASP.NET Core', 'EF Core', 'Azure OpenAI', 'RAG', 'SignalR', 'Entra ID SSO'].map((tag) => (
                <span
                  key={tag}
                  className="font-[var(--font-mono)] text-xs px-2.5 py-1 rounded-md bg-[#020617]/70 border border-slate-800 text-[#4ADE80]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Card 2: Bare-Metal & Networking */}
          <div className="impact-card md:col-span-5 glass-panel glass-panel-hover rounded-3xl p-7 relative overflow-hidden">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="h-12 w-12 rounded-2xl bg-[#38BDF8]/15 border border-[#38BDF8]/35 flex items-center justify-center text-[#38BDF8]">
                <HardDrives size={24} weight="duotone" aria-hidden="true" />
              </div>
              <span className="font-[var(--font-mono)] text-xs px-3 py-1 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700">
                Linux · Docker · VPN
              </span>
            </div>
            <h3 className="font-[var(--font-display)] font-bold text-xl sm:text-2xl text-white mb-2.5">
              {lang === 'vi'
                ? 'Hạ tầng Linux Server, Mạng & Phần cứng'
                : 'Linux Server, Networking & Hardware Depth'}
            </h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {lang === 'vi'
                ? '3 năm thực chiến phần cứng PC/Laptop, mạng LAN/Router DrayTek/SSL VPN, hệ thống Camera CCTV và vận hành Ubuntu VPS + Docker + Cloudflare Tunnel HTTPS.'
                : '3 years of hands-on PC/Laptop hardware, DrayTek Router/SSL VPN networking, CCTV systems, and self-hosted Ubuntu VPS + Docker + Cloudflare Tunnel HTTPS.'}
            </p>
          </div>

          {/* Card 3: Vendor & User Rollout */}
          <div className="impact-card md:col-span-5 glass-panel glass-panel-hover rounded-3xl p-7">
            <div className="h-11 w-11 rounded-2xl bg-purple-500/15 border border-purple-500/35 flex items-center justify-center text-purple-300 mb-4">
              <Handshake size={22} weight="duotone" aria-hidden="true" />
            </div>
            <h3 className="font-[var(--font-display)] font-bold text-lg sm:text-xl text-white mb-2">
              {lang === 'vi'
                ? 'Triển khai Production & Chuyển giao Vendor'
                : 'Production Rollout & Vendor Handovers'}
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {lang === 'vi'
                ? 'Không chỉ viết code: trực tiếp bàn giao sản phẩm cho phòng HR/Kế toán/BOD, tiếp nhận chuyển giao hệ thống Local/Retail từ nhà cung cấp và hỗ trợ tận tâm người dùng cuối.'
                : 'Beyond writing code: leading HR/Accounting/BOD rollouts, absorbing third-party vendor systems (Apollo, PTX), and delivering attentive end-user training & support.'}
            </p>
          </div>

          {/* Card 4: Live Zero-Trust Self-Hosted Pipeline Visualizer */}
          <div className="impact-card md:col-span-7 glass-panel glass-panel-hover rounded-3xl p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <Brain size={20} className="text-[#4ADE80]" weight="duotone" aria-hidden="true" />
                <span className="font-[var(--font-display)] font-bold text-lg text-white">
                  {lang === 'vi'
                    ? 'Kiến trúc Tự Vận Hành (CI/CD → Home VPS → HTTPS)'
                    : 'Live Self-Hosted Architecture (CI/CD → Home VPS → HTTPS)'}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[11px] text-[#4ADE80]">
                <ShieldCheck size={14} weight="fill" aria-hidden="true" />
                Zero Open Ports
              </span>
            </div>

            {/* Clean animated SVG data flow */}
            <div className="rounded-2xl bg-[#020617]/80 border border-slate-800/90 p-4 overflow-x-auto">
              <svg
                viewBox="0 0 680 96"
                className="w-full min-w-[520px] h-auto"
                role="img"
                aria-label="CI/CD deployment flow from GitHub Actions to Ubuntu Server and Cloudflare Tunnel HTTPS"
              >
                {/* Connecting animated lines */}
                <path
                  d="M 142 48 L 210 48"
                  stroke="#22C55E"
                  strokeWidth="2"
                  fill="none"
                  className="animate-dash-flow"
                />
                <path
                  d="M 358 48 L 426 48"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  fill="none"
                  className="animate-dash-flow"
                />
                <path
                  d="M 556 48 L 600 48"
                  stroke="#4ADE80"
                  strokeWidth="2"
                  fill="none"
                  className="animate-dash-flow"
                />

                {/* Node 1 */}
                <rect x="8" y="18" width="134" height="60" rx="12" fill="#0F172A" stroke="#334155" />
                <text x="75" y="43" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontFamily="JetBrains Mono" fontWeight="600">
                  GitHub Actions
                </text>
                <text x="75" y="61" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
                  CI/CD Build
                </text>

                {/* Node 2 */}
                <rect x="210" y="18" width="148" height="60" rx="12" fill="#0F172A" stroke="#22C55E" strokeOpacity="0.65" />
                <text x="284" y="43" textAnchor="middle" fill="#4ADE80" fontSize="12" fontFamily="JetBrains Mono" fontWeight="600">
                  Ubuntu 24.04 VPS
                </text>
                <text x="284" y="61" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
                  Docker · DrayTek VPN
                </text>

                {/* Node 3 */}
                <rect x="426" y="18" width="130" height="60" rx="12" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.65" />
                <text x="491" y="43" textAnchor="middle" fill="#38BDF8" fontSize="12" fontFamily="JetBrains Mono" fontWeight="600">
                  Cloudflare
                </text>
                <text x="491" y="61" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
                  nhien-home Tunnel
                </text>

                {/* Node 4 */}
                <rect x="600" y="24" width="72" height="48" rx="12" fill="#22C55E" fillOpacity="0.16" stroke="#22C55E" />
                <text x="636" y="46" textAnchor="middle" fill="#4ADE80" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">
                  HTTPS
                </text>
                <text x="636" y="61" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono">
                  200 OK
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
