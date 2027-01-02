import React, { useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle,
  Code,
  Copy,
  Cpu,
  Database,
  DesktopTower,
  DownloadSimple,
  EnvelopeSimple,
  Eye,
  GitBranch,
  GithubLogo,
  GraduationCap,
  HardDrives,
  MapPin,
  Phone,
  SecurityCamera,
  Sparkle,
  Stack,
  TerminalWindow,
  WifiHigh,
} from '@phosphor-icons/react';
import { BOOK_CHAPTERS } from '../data/bookChapters';
import {
  HERO_METRICS,
  Lang,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SKILL_GROUPS,
  SkillGroup,
  SOFT_STRENGTHS,
  TIMELINE,
  UI_COPY,
} from '../data/portfolioData';
import { TactileButton } from './TactileButton';

export interface SpreadPair {
  index: number;
  left: React.ReactNode;
  right: React.ReactNode;
}

interface BookPageShellProps {
  side: 'left' | 'right';
  pageNumber: string;
  chapterLabel: string;
  runningRight?: string;
  children: React.ReactNode;
}

function BookPageShell({
  side,
  pageNumber,
  chapterLabel,
  runningRight = 'THÁI BẢO HẠO NHIÊN',
  children,
}: BookPageShellProps) {
  const isLeft = side === 'left';

  return (
    <div
      className={`book-paper relative flex h-full w-full flex-col justify-between overflow-hidden text-[var(--ink-primary)] ${
        isLeft ? 'rounded-l-[2px]' : 'rounded-r-[2px]'
      }`}
    >
      {/* Realistic 3D curved spine arch shadow + subtle sunlit paper crest */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-20 w-16 ${
          isLeft ? 'right-0 spine-gutter-left' : 'left-0 spine-gutter-right'
        }`}
      />

      {/* Delicate outer edge roll shading where paper meets stacked sheets */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-20 w-3.5 ${
          isLeft ? 'left-0 outer-roll-left' : 'right-0 outer-roll-right'
        }`}
      />

      {/* Printed running header */}
      <div
        className={`relative z-10 flex shrink-0 items-center justify-between border-b border-[var(--paper-border)] px-5 pb-2 pt-3.5 text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)] xl:px-7 xl:pt-4 ${
          isLeft ? 'pr-8 xl:pr-10' : 'pl-8 xl:pl-10'
        }`}
      >
        <span className="truncate font-semibold text-[var(--accent-primary)]">
          {chapterLabel}
        </span>
        <span className="hidden truncate opacity-75 sm:inline">{runningRight}</span>
      </div>

      {/* Main page body */}
      <div
        className={`page-scroll relative z-10 flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 py-3.5 xl:px-7 xl:py-4 ${
          isLeft ? 'pr-8 xl:pr-10' : 'pl-8 xl:pl-10'
        }`}
      >
        {children}
      </div>

      {/* Authentic outer-corner printed folio footer (clear of corner curl) */}
      <div
        className={`relative z-10 flex shrink-0 items-center justify-between border-t border-[var(--paper-border)] py-2 font-mono text-[10px] text-[var(--ink-muted)] ${
          isLeft
            ? 'pl-9 pr-8 xl:pl-10 xl:pr-10'
            : 'pl-8 pr-9 xl:pl-10 xl:pr-10'
        }`}
      >
        {isLeft ? (
          <>
            <span className="font-semibold text-[var(--ink-secondary)]">p. {pageNumber}</span>
            <span className="opacity-70">Software × Hardware Edition</span>
          </>
        ) : (
          <>
            <span className="opacity-70">portfolio.kienvietcons.cloud</span>
            <span className="font-semibold text-[var(--ink-secondary)]">p. {pageNumber}</span>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   Interactive Skill Matrix Page (Spread 5, Page 12)
   ========================================================================= */
function InteractiveSkillsPage({
  lang,
  filter,
  onChangeFilter,
}: {
  lang: Lang;
  filter: 'all' | SkillGroup['id'];
  onChangeFilter: (next: 'all' | SkillGroup['id']) => void;
}) {
  const copy = UI_COPY[lang].skills;

  const tabs: { id: 'all' | SkillGroup['id']; label: string }[] = [
    { id: 'all', label: copy.filterAll },
    { id: 'backend', label: '.NET / PHP' },
    { id: 'frontend-ai', label: 'React / AI' },
    { id: 'database-devops', label: 'DB / DevOps' },
    { id: 'infra-hardware', label: lang === 'vi' ? 'Phần cứng' : 'Hardware' },
  ];

  const activeGroup =
    filter === 'all' ? null : SKILL_GROUPS.find((g) => g.id === filter) ?? SKILL_GROUPS[0];

  const allHighlights = SKILL_GROUPS.flatMap((group) =>
    group.items.slice(0, 2).map((item) => ({ ...item, groupId: group.id }))
  );

  const barColors: Record<SkillGroup['id'], string> = {
    backend: 'from-[#1F5068] to-[#5E8FA6]',
    'frontend-ai': 'from-[#2E5E4A] to-[#6E9C86]',
    'database-devops': 'from-[#5F3F6B] to-[#9A7FA5]',
    'infra-hardware': 'from-[#8F5F1A] to-[#C79A4A]',
  };

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div>
        <h3 className="font-serif text-xl font-bold leading-tight text-[var(--ink-primary)] xl:text-2xl">
          {copy.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
          {copy.subtitle}
        </p>

        {/* Interactive tactile filter tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <TactileButton
                key={tab.id}
                variant={isActive ? 'primary' : 'pill'}
                magnetic={false}
                onClick={() => onChangeFilter(tab.id)}
                className={`!rounded-full !px-2.5 !py-1 text-[11px] ${
                  isActive ? '' : '!shadow-none'
                }`}
              >
                {tab.label}
              </TactileButton>
            );
          })}
        </div>
      </div>

      {/* Skills display */}
      <div className="flex-1 space-y-2.5 overflow-y-auto py-1 page-scroll">
        {activeGroup ? (
          <div className="space-y-2.5 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3.5 shadow-xs">
            <div>
              <p className="font-display text-xs font-bold text-[var(--ink-primary)]">
                {activeGroup.title[lang]}
              </p>
              <p className="text-[11px] text-[var(--ink-muted)]">{activeGroup.subtitle[lang]}</p>
            </div>
            <div className="space-y-2.5">
              {activeGroup.items.map((skill) => (
                <div key={skill.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">{skill.name}</span>
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                      {skill.level}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    <div
                      className={`skill-bar-shimmer relative h-full rounded-full bg-gradient-to-r transition-all duration-500 ${barColors[activeGroup.id]}`}
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                  {skill.note && (
                    <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {skill.note[lang]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {allHighlights.map((skill) => (
              <div
                key={skill.name}
                className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-1.5 transition-colors hover:border-[var(--accent-primary)]/50"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[var(--ink-primary)]">
                    {skill.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                    {skill.level}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                  <div
                    className={`skill-bar-shimmer relative h-full rounded-full bg-gradient-to-r transition-all duration-500 ${barColors[skill.groupId]}`}
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom quick insight */}
      <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-tint)] px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
        <span className="font-mono font-semibold text-[var(--accent-primary)]">TIP · </span>
        {lang === 'vi'
          ? 'Bấm từng nhóm ở trên để xem chi tiết ghi chú triển khai thực tế.'
          : 'Click any discipline pill above to inspect production deployment notes.'}
      </div>
    </div>
  );
}

/* =========================================================================
   Interactive Contact & Copy Page (Spread 6, Page 13)
   ========================================================================= */
function InteractiveContactLeftPage({ lang }: { lang: Lang }) {
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | null>(null);
  const copy = UI_COPY[lang].contact;
  const strengths = SOFT_STRENGTHS[lang];

  const handleCopy = async (key: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--paper-tint-mint)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
          <Sparkle size={12} weight="fill" />
          {UI_COPY[lang].experience.strengthsTitle}
        </span>
        <h3 className="mt-2 font-serif text-xl font-bold leading-tight text-[var(--ink-primary)] xl:text-2xl">
          {copy.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
          {copy.subtitle}
        </p>
      </div>

      {/* 4 Soft Strengths */}
      <div className="space-y-2">
        {strengths.map((item, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-xs leading-snug text-[var(--ink-primary)]"
          >
            <CheckCircle
              size={16}
              weight="fill"
              className="mt-0.5 shrink-0 text-[var(--accent-secondary)]"
            />
            <span>{item}</span>
          </div>
        ))}
      </div>

      {/* 1-Click Copy Contact Tiles */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-card)] p-2.5 shadow-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--paper-tint)] text-[var(--accent-primary)]">
              <EnvelopeSimple size={16} weight="duotone" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Email</p>
              <p className="truncate font-mono text-xs font-semibold text-[var(--ink-primary)]">
                {PROFILE.email}
              </p>
            </div>
          </div>
          <TactileButton
            variant={copiedKey === 'email' ? 'primary' : 'secondary'}
            magnetic={false}
            onClick={() => handleCopy('email', PROFILE.email)}
            className="shrink-0 !rounded-lg !px-2.5 !py-1.5 text-[11px]"
          >
            {copiedKey === 'email' ? (
              <>
                <Check size={13} weight="bold" />
                {copy.copied}
              </>
            ) : (
              <>
                <Copy size={13} weight="bold" />
                {lang === 'vi' ? 'Chép' : 'Copy'}
              </>
            )}
          </TactileButton>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-card)] p-2.5 shadow-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--paper-tint-mint)] text-[var(--accent-secondary)]">
              <Phone size={16} weight="duotone" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                {lang === 'vi' ? 'Điện thoại / Zalo' : 'Phone / Zalo'}
              </p>
              <p className="truncate font-mono text-xs font-semibold text-[var(--ink-primary)]">
                {PROFILE.phone}
              </p>
            </div>
          </div>
          <TactileButton
            variant={copiedKey === 'phone' ? 'primary' : 'secondary'}
            magnetic={false}
            onClick={() => handleCopy('phone', PROFILE.phone)}
            className="shrink-0 !rounded-lg !px-2.5 !py-1.5 text-[11px]"
          >
            {copiedKey === 'phone' ? (
              <>
                <Check size={13} weight="bold" />
                {copy.copied}
              </>
            ) : (
              <>
                <Copy size={13} weight="bold" />
                {lang === 'vi' ? 'Chép' : 'Copy'}
              </>
            )}
          </TactileButton>
        </div>

        <div className="flex items-center gap-2 px-1 pt-0.5 text-[11px] text-[var(--ink-muted)]">
          <MapPin size={14} weight="duotone" className="text-[var(--accent-primary)]" />
          <span>{PROFILE.location[lang]}</span>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   Builder for all 7 Book Spreads (14 Editorial Pages)
   ========================================================================= */
interface BuildSpreadsOptions {
  lang: Lang;
  skillFilter: 'all' | SkillGroup['id'];
  onChangeSkillFilter: (next: 'all' | SkillGroup['id']) => void;
  onJumpToSpread: (index: number) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function buildBookSpreads({
  lang,
  skillFilter,
  onChangeSkillFilter,
  onJumpToSpread,
  onSelectProject,
}: BuildSpreadsOptions): SpreadPair[] {
  const mebi = PROJECTS[0];
  const bod = PROJECTS[1];
  const apollo = PROJECTS[2];
  const homelab = PROJECTS[3];

  const renderProjectPlate = (
    project: ProjectItem,
    imageSrc: string,
    compact = false
  ) => (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Studio Image Card */}
      <div
        onClick={() => onSelectProject(project)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectProject(project);
          }
        }}
        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--paper-border-strong)] bg-slate-900 shadow-[0_14px_30px_-14px_rgba(15,23,42,0.32)]"
      >
        <img
          src={imageSrc}
          alt={project.title[lang]}
          loading="eager"
          decoding="sync"
          className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
            compact ? 'h-36 xl:h-40' : 'h-56 xl:h-64'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-slate-950/70 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: project.accentColor }}
          />
          {project.period[lang]}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span className="rounded-lg bg-white/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
            {project.category[lang]}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
            <ArrowUpRight size={15} weight="bold" />
          </span>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-3 gap-2">
        {project.metrics.map((m) => (
          <div
            key={m.value}
            className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-2.5 text-center shadow-xs"
          >
            <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
              {m.label[lang]}
            </p>
            <p className="mt-0.5 truncate font-display text-xs font-bold text-[var(--ink-primary)]">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tactile Inspect Modal CTA */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-tint)] px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            {lang === 'vi' ? 'Vai trò chính' : 'Primary Role'}
          </p>
          <p className="text-[11.5px] font-semibold leading-snug text-[var(--ink-primary)]">
            {project.role[lang]}
          </p>
        </div>
        <TactileButton
          variant="primary"
          onClick={() => onSelectProject(project)}
          className="shrink-0 !rounded-xl !px-3.5 !py-2 text-xs"
        >
          <Eye size={14} weight="bold" />
          {UI_COPY[lang].projects.inspectBtn}
        </TactileButton>
      </div>
    </div>
  );

  const renderProjectNarrative = (project: ProjectItem) => (
    <div className="flex h-full flex-col justify-between gap-3">
      <div>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: `${project.accentColor}18`,
            // Leaning on the ink keeps the label readable on light and on dark paper
            color: `color-mix(in oklab, ${project.accentColor} 65%, var(--ink-primary))`,
          }}
        >
          <Code size={12} weight="bold" />
          {project.category[lang]}
        </span>
        <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-[var(--ink-primary)] xl:text-[23px]">
          {project.title[lang]}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] xl:text-[13px]">
          {project.summary[lang]}
        </p>
      </div>

      {/* 3 Numbered Engineering Highlights */}
      <div className="space-y-2">
        {project.highlights[lang].map((hl, i) => (
          <div
            key={i}
            className="flex items-start gap-2.5 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-2.5 text-[11.5px] leading-relaxed text-[var(--ink-primary)] xl:text-xs"
          >
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold text-white"
              style={{ backgroundColor: project.accentColor }}
            >
              0{i + 1}
            </span>
            <span>{hl}</span>
          </div>
        ))}
      </div>

      {/* Tech stack pills */}
      <div>
        <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {UI_COPY[lang].projects.stackTitle}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-card)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCompactProjectPage = (project: ProjectItem, imageSrc: string) => (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div
        onClick={() => onSelectProject(project)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectProject(project);
          }
        }}
        className="group relative h-36 cursor-pointer overflow-hidden rounded-2xl border border-[var(--paper-border-strong)] bg-slate-900 shadow-sm xl:h-40"
      >
        <img
          src={imageSrc}
          alt={project.title[lang]}
          loading="eager"
          decoding="sync"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
        <span className="absolute left-3 top-2.5 rounded-full bg-slate-950/70 px-2.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-md">
          {project.period[lang]}
        </span>
        <span className="absolute bottom-2.5 left-3 right-3 font-serif text-base font-bold leading-snug text-white">
          {project.title[lang]}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
        {project.summary[lang]}
      </p>

      <div className="space-y-1.5">
        {project.highlights[lang].slice(0, 2).map((bullet, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-2.5 py-2 text-[11px] leading-snug text-[var(--ink-primary)]"
          >
            <CheckCircle
              size={14}
              weight="fill"
              className="mt-0.5 shrink-0"
              style={{ color: `color-mix(in oklab, ${project.accentColor} 65%, var(--ink-primary))` }}
            />
            <span>{bullet}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap gap-1">
          {project.stack.slice(0, 5).map((t) => (
            <span
              key={t}
              className="rounded-md border border-[var(--paper-border)] bg-[var(--paper-tint)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]"
            >
              {t}
            </span>
          ))}
        </div>
        <TactileButton
          variant="secondary"
          magnetic={false}
          onClick={() => onSelectProject(project)}
          className="!rounded-lg !px-2.5 !py-1.5 text-[11px]"
        >
          <Eye size={13} weight="bold" />
          {lang === 'vi' ? 'Chi tiết' : 'Inspect'}
        </TactileButton>
      </div>
    </div>
  );

  return [
    /* =====================================================================
       SPREAD 0 (p.01–02): EMBOSSED HARDCOVER PLATE + AUTHOR FOLIO & TOC
       ===================================================================== */
    {
      index: 0,
      left: (
        <div className="book-print relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[2px] bg-gradient-to-br from-[#3D2216] via-[#532F1F] to-[#26140D] p-6 text-[#FBF3E2] dark:from-[#21130C] dark:via-[#2F1B12] dark:to-[#160C07] xl:p-8">
          {/* Spine valley shadow along right edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-14 bg-gradient-to-l from-black/52 via-black/16 to-transparent"
          />

          {/* Embossed Antique Gold-Foil Hardware PCB & Software Filigree Frame SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 500 680"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            preserveAspectRatio="none"
          >
            <rect
              x="16"
              y="16"
              width="468"
              height="648"
              rx="10"
              fill="none"
              stroke="#E5BD6B"
              strokeWidth="1.2"
              strokeOpacity="0.65"
            />
            <rect
              x="24"
              y="24"
              width="452"
              height="632"
              rx="6"
              fill="none"
              stroke="#F3D99B"
              strokeWidth="0.75"
              strokeOpacity="0.45"
              strokeDasharray="6 6"
            />
            {/* Embossed antique gold & jade circuit corner traces */}
            <path
              d="M 24 95 L 70 95 L 92 117 L 150 117"
              fill="none"
              stroke="#F3D99B"
              strokeWidth="1.2"
              className="animate-dash-flow"
            />
            <circle cx="150" cy="117" r="3" fill="#F3D99B" />
            <path
              d="M 476 560 L 420 560 L 395 535 L 330 535"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="1.2"
              className="animate-dash-flow"
            />
            <circle cx="330" cy="535" r="3" fill="#5EEAD4" />
          </svg>

          {/* Soft antique candlelight warm shimmer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-amber-400/18 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 h-64 w-64 rounded-full bg-emerald-400/12 blur-3xl"
          />

          {/* Top Edition Seal */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-950/35 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-100 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              EDITION 2026 · VOL. I
            </span>
            <span className="font-mono text-[10px] tracking-widest text-amber-200/90">
              HUTECH · 3.64 GPA
            </span>
          </div>

          {/* Center Book Title Typography */}
          <div className="relative z-10 my-auto space-y-4 py-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-200/90">
              {lang === 'vi'
                ? 'HỒ SƠ KỸ SƯ PHẦN MỀM & HẠ TẦNG'
                : 'SOFTWARE & SYSTEMS MONOGRAPH'}
            </p>
            <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#FFF8EA] xl:text-[44px]">
              {PROFILE.fullName[lang]}
            </h1>
            <div className="h-[2px] w-20 bg-gradient-to-r from-amber-300 via-yellow-200 to-teal-300" />
            <p className="font-display text-sm font-semibold text-amber-100 xl:text-[15px]">
              {PROFILE.role[lang]}
            </p>
            <p className="max-w-md text-xs leading-relaxed text-amber-50/85 xl:text-[13px]">
              {PROFILE.heroTagline[lang]}
            </p>

            {/* Dual Hardware + Software Foil Pillars */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-xl border border-amber-200/20 bg-black/20 p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-amber-300">
                  <Code size={15} weight="bold" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                    Software Stack
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-amber-50/90">
                  .NET Core · PHP · React 19 · Azure OpenAI
                </p>
              </div>
              <div className="rounded-xl border border-amber-200/20 bg-black/20 p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-teal-300">
                  <Cpu size={15} weight="bold" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                    Hardware & Infra
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-amber-50/90">
                  Ubuntu VPS · Docker · DrayTek VPN · CCTV
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Hardcover CTAs */}
          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <TactileButton
                variant="primary"
                onClick={() => onJumpToSpread(1)}
                className="!rounded-xl !px-4 !py-2.5 text-xs shadow-lg"
              >
                <span>{lang === 'vi' ? 'Mở trang tiếp theo' : 'Open Next Chapter'}</span>
                <ArrowRight size={15} weight="bold" />
              </TactileButton>
              <TactileButton
                href={PROFILE.cvPaths[lang]}
                download
                variant="secondary"
                className="!rounded-xl !border-amber-200/30 !bg-amber-950/35 !px-3.5 !py-2.5 !text-amber-50 text-xs backdrop-blur-md hover:!border-amber-300 hover:!bg-amber-900/45"
              >
                <DownloadSimple size={15} weight="bold" />
                <span>{UI_COPY[lang].hero.ctaSecondary}</span>
              </TactileButton>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-amber-200/20 pt-2.5 font-mono text-[10px] text-amber-200/80">
              <span className="whitespace-nowrap">p. 01 · HARDCOVER</span>
              <span className="hidden whitespace-nowrap lg:inline">
                {lang === 'vi' ? 'Cuộn chuột hoặc giữ kéo để lật ↓' : 'Scroll or drag page to flip ↓'}
              </span>
              <span className="whitespace-nowrap lg:hidden">
                {lang === 'vi' ? 'Vuốt xuống để đọc tiếp ↓' : 'Swipe down to read ↓'}
              </span>
            </div>
          </div>
        </div>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="02"
          chapterLabel={lang === 'vi' ? '01 · HỒ SƠ & MỤC LỤC' : '01 · PROFILE & CONTENTS'}
        >
          {/* Author portrait header */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 shadow-xs">
            <div className="relative shrink-0">
              <img
                src={PROFILE.avatarPath}
                alt={PROFILE.fullName[lang]}
                loading="eager"
                decoding="sync"
                className="h-16 w-16 rounded-2xl border-2 border-[var(--accent-primary)]/40 bg-slate-200 object-cover object-top shadow-sm dark:bg-slate-800 xl:h-[72px] xl:w-[72px]"
              />
              <span
                title="Available"
                className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--paper-card)]"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                {UI_COPY[lang].hero.status}
              </p>
              <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[var(--ink-primary)]">
                {PROFILE.fullName[lang]}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                <MapPin size={13} weight="duotone" className="text-[var(--accent-primary)]" />
                {PROFILE.location[lang]} · {PROFILE.birthYear}
              </p>
            </div>
          </div>

          {/* 4 Bright Editorial KPI Tiles */}
          <div className="grid grid-cols-2 gap-2">
            {HERO_METRICS.map((m) => (
              <div
                key={m.label.en}
                className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)]/50 hover:shadow-sm"
              >
                <p className="font-serif text-xl font-bold text-[var(--accent-primary)]">
                  {m.decimals ? m.value.toFixed(m.decimals) : m.value}
                  <span className="text-sm font-semibold">{m.suffix}</span>
                </p>
                <p className="text-[11px] font-semibold text-[var(--ink-primary)]">
                  {m.label[lang]}
                </p>
                <p className="mt-0.5 font-mono text-[9.5px] leading-snug text-[var(--ink-muted)]">
                  {m.detail[lang]}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Clickable Table of Contents */}
          <div className="rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                {lang === 'vi' ? 'MỤC LỤC TƯƠNG TÁC — BẤM ĐỂ LẬT NHANH' : 'TABLE OF CONTENTS — CLICK TO JUMP'}
              </span>
            </div>
            <div className="space-y-1">
              {BOOK_CHAPTERS.slice(1).map((ch) => (
                <button
                  key={ch.spreadIndex}
                  type="button"
                  onClick={() => onJumpToSpread(ch.spreadIndex)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-all duration-200 hover:bg-[var(--paper-tint)] active:scale-[0.98]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125"
                      style={{ backgroundColor: ch.ribbonColor }}
                    />
                    <span className="font-mono text-[10px] font-bold text-[var(--ink-muted)]">
                      {ch.code}
                    </span>
                    <span className="text-xs font-medium leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                      {ch.fullTitle[lang]}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-[var(--ink-muted)]">
                    <span>p.{ch.pages}</span>
                    <ArrowRight
                      size={12}
                      weight="bold"
                      className="text-[var(--accent-primary)] opacity-60 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </BookPageShell>
      ),
    },

    /* =====================================================================
       SPREAD 1 (p.03–04): HARDWARE × SOFTWARE FUSION ARCHITECTURE
       ===================================================================== */
    {
      index: 1,
      left: (
        <BookPageShell
          side="left"
          pageNumber="03"
          chapterLabel={lang === 'vi' ? '02 · PHẦN CỨNG × PHẦN MỀM' : '02 · HARDWARE × SOFTWARE'}
        >
          <div className="flex h-full flex-col justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold leading-snug text-[var(--ink-primary)] xl:text-2xl">
                {lang === 'vi'
                  ? 'Làm chủ từ Phần cứng Bare-Metal đến Phần mềm & AI'
                  : 'Mastering Bare-Metal Hardware to Applied AI Software'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {UI_COPY[lang].impact.subtitle}
              </p>
            </div>

            {/* Sunlit Hardware + Software Bespoke Isometric Studio Illustration */}
            <div className="group relative overflow-hidden rounded-2xl border border-[var(--paper-border-strong)] bg-slate-100 shadow-[0_14px_30px_-14px_rgba(15,23,42,0.22)] dark:bg-slate-900">
              <img
                src="/images/chapter-hardware-software.jpg"
                alt="Hardware and Software Engineering Architecture"
                loading="eager"
                decoding="sync"
                className="h-44 w-full object-cover transition-transform duration-700 group-hover:scale-105 xl:h-52"
              />
              <div className="absolute inset-x-2.5 bottom-2.5 rounded-xl border border-white/15 bg-slate-950/85 px-3 py-1.5 shadow-md backdrop-blur-md">
                <p className="font-mono text-[9.5px] font-semibold tracking-wider text-emerald-300">
                  BARE-METAL → LINUX VPS → DOCKER → .NET / REACT / AI → CLOUDFLARE HTTPS
                </p>
              </div>
            </div>

            {/* Hardware vs Software Dual Stack Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-tint)] p-3">
                <div className="flex items-center gap-1.5 text-[var(--accent-primary)]">
                  <Code size={16} weight="duotone" />
                  <span className="font-display text-xs font-bold">
                    {lang === 'vi' ? 'Tầng Phần mềm' : 'Software Layer'}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1 text-[11px] text-[var(--ink-secondary)]">
                  <li>• ASP.NET Core (CQRS) & PHP</li>
                  <li>• React 19, Next.js & TypeScript</li>
                  <li>• Azure OpenAI, RAG & SignalR</li>
                </ul>
              </div>
              <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-tint-mint)] p-3">
                <div className="flex items-center gap-1.5 text-[var(--accent-secondary)]">
                  <HardDrives size={16} weight="duotone" />
                  <span className="font-display text-xs font-bold">
                    {lang === 'vi' ? 'Tầng Phần cứng' : 'Hardware Layer'}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1 text-[11px] text-[var(--ink-secondary)]">
                  <li>• Ubuntu Server · Hyper-V · PC</li>
                  <li>• DrayTek SSL VPN · Wake-on-LAN</li>
                  <li>• LAN / Switch / Wi-Fi & CCTV</li>
                </ul>
              </div>
            </div>
          </div>
        </BookPageShell>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="04"
          chapterLabel={lang === 'vi' ? '02 · KIẾN TRÚC THỰC CHIẾN' : '02 · LIVE ARCHITECTURE'}
        >
          <div className="flex h-full flex-col justify-between gap-3">
            {/* 3 Engineering Pillars */}
            <div className="space-y-2">
              <div className="flex items-start gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 shadow-xs transition-transform duration-200 hover:-translate-y-0.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--paper-tint)] text-[var(--accent-primary)]">
                  <Stack size={18} weight="duotone" />
                </span>
                <div>
                  <h3 className="font-display text-xs font-bold text-[var(--ink-primary)]">
                    {lang === 'vi'
                      ? 'Kiến trúc Backend Doanh nghiệp & AI RAG'
                      : 'Enterprise Backend & Applied AI RAG'}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {lang === 'vi'
                      ? 'Thiết kế REST API sạch theo OOP/CQRS trên C# .NET Core & PHP, tích hợp Azure OpenAI lọc CV, tạo đề test & phân tích vận hành.'
                      : 'Clean OOP/CQRS APIs in C# .NET Core & PHP integrated with Azure OpenAI for CV screening, test generation & ops auditing.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 shadow-xs transition-transform duration-200 hover:-translate-y-0.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--paper-tint-mint)] text-[var(--accent-secondary)]">
                  <DesktopTower size={18} weight="duotone" />
                </span>
                <div>
                  <h3 className="font-display text-xs font-bold text-[var(--ink-primary)]">
                    {lang === 'vi'
                      ? 'Hệ thống Phần cứng, Mạng LAN & Camera CCTV'
                      : 'Hardware, Structured LAN & CCTV Systems'}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {lang === 'vi'
                      ? '3 năm trực tiếp sửa chữa/nâng cấp PC, cấu hình DrayTek VPN, Router/Switch, máy chấm công & Camera — chẩn đoán lỗi xuyên suốt mọi tầng.'
                      : '3 years repairing PCs, deploying DrayTek VPN, Routers/Switches & CCTV — diagnosing root causes across every layer.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 shadow-xs transition-transform duration-200 hover:-translate-y-0.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--paper-tint-amber)] text-[var(--accent-amber)]">
                  <TerminalWindow size={18} weight="duotone" />
                </span>
                <div>
                  <h3 className="font-display text-xs font-bold text-[var(--ink-primary)]">
                    {lang === 'vi'
                      ? 'Self-Hosted Linux VPS & Tự động hóa CI/CD'
                      : 'Self-Hosted Linux VPS & CI/CD Delivery'}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {lang === 'vi'
                      ? 'Trang sách bạn đang xem chạy trực tiếp trên Ubuntu Server 24.04 tại nhà qua Docker, Tailscale & Cloudflare Zero-Trust HTTPS.'
                      : 'This very book portfolio runs on my self-hosted Ubuntu 24.04 server via Docker, Tailscale & Cloudflare Zero-Trust HTTPS.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Animated Hardware-to-Cloud Live Pipeline Diagram */}
            <div className="rounded-2xl border border-[var(--paper-border-strong)] bg-[var(--paper-card)] p-3.5 shadow-xs">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  LIVE PRODUCTION TOPOLOGY
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--paper-tint-mint)] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--accent-secondary)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  ONLINE
                </span>
              </div>

              <div className="grid grid-cols-4 items-center gap-1.5 text-center">
                {[
                  { icon: GitBranch, label: 'GitHub', sub: 'CI/CD' },
                  { icon: HardDrives, label: 'Ubuntu', sub: 'Home VPS' },
                  { icon: Database, label: 'Docker', sub: 'Nginx' },
                  { icon: WifiHigh, label: 'Edge', sub: 'CF HTTPS' },
                ].map((node) => {
                  const Icon = node.icon;
                  return (
                    <div
                      key={node.label}
                      className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-tint)] px-1.5 py-2"
                    >
                      <Icon
                        size={17}
                        weight="duotone"
                        className="mx-auto text-[var(--accent-primary)]"
                      />
                      <p className="mt-1 font-display text-[10.5px] font-bold text-[var(--ink-primary)]">
                        {node.label}
                      </p>
                      <p className="font-mono text-[9px] text-[var(--ink-muted)]">{node.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--ink-muted)]">
                  <SecurityCamera size={14} weight="duotone" className="text-[var(--accent-secondary)]" />
                  <span>Zero open router ports · Tailscale Mesh</span>
                </div>
                <TactileButton
                  variant="primary"
                  magnetic={false}
                  onClick={() => onJumpToSpread(2)}
                  className="!rounded-lg !px-3 !py-1.5 text-[11px]"
                >
                  <span>{lang === 'vi' ? 'Xem Dự án' : 'Case Studies'}</span>
                  <ArrowRight size={13} weight="bold" />
                </TactileButton>
              </div>
            </div>
          </div>
        </BookPageShell>
      ),
    },

    /* =====================================================================
       SPREAD 2 (p.05–06): CASE STUDY 01 — MEBIHR ENTERPRISE AI & HRM
       ===================================================================== */
    {
      index: 2,
      left: (
        <BookPageShell
          side="left"
          pageNumber="05"
          chapterLabel={lang === 'vi' ? '03 · DỰ ÁN TIÊU BIỂU 01' : '03 · CASE STUDY 01'}
        >
          {renderProjectPlate(mebi, '/images/project-mebihr.jpg')}
        </BookPageShell>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="06"
          chapterLabel="MEBIHR · .NET CORE + AZURE OPENAI"
        >
          {renderProjectNarrative(mebi)}
        </BookPageShell>
      ),
    },

    /* =====================================================================
       SPREAD 3 (p.07–08): CASE STUDY 02 — BOD PORTAL & AI SALES CRM
       (Alternating left narrative / right visual plate rhythm!)
       ===================================================================== */
    {
      index: 3,
      left: (
        <BookPageShell
          side="left"
          pageNumber="07"
          chapterLabel={lang === 'vi' ? '04 · DỰ ÁN TIÊU BIỂU 02' : '04 · CASE STUDY 02'}
        >
          {renderProjectNarrative(bod)}
        </BookPageShell>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="08"
          chapterLabel="BOD FINANCE · NEXT.JS & AI CRM"
        >
          {renderProjectPlate(bod, '/images/project-bod-crm.jpg')}
        </BookPageShell>
      ),
    },

    /* =====================================================================
       SPREAD 4 (p.09–10): RETAIL OPS (APOLLO/PTX) & E-COMMERCE / HOME VPS
       ===================================================================== */
    {
      index: 4,
      left: (
        <BookPageShell
          side="left"
          pageNumber="09"
          chapterLabel={lang === 'vi' ? '05 · DỰ ÁN 03 · RETAIL & WEB' : '05 · CASE 03 · RETAIL & WEB'}
        >
          {renderCompactProjectPage(apollo, '/images/project-retail-infra.jpg')}
        </BookPageShell>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="10"
          chapterLabel={lang === 'vi' ? '05 · DỰ ÁN 04 · TMĐT & HOME VPS' : '05 · CASE 04 · E-COMMERCE & VPS'}
        >
          {renderCompactProjectPage(homelab, '/images/project-homelab.jpg')}
        </BookPageShell>
      ),
    },

    /* =====================================================================
       SPREAD 5 (p.11–12): CAREER TIMELINE & INTERACTIVE SKILL MATRIX
       ===================================================================== */
    {
      index: 5,
      left: (
        <BookPageShell
          side="left"
          pageNumber="11"
          chapterLabel={lang === 'vi' ? '06 · HÀNH TRÌNH NGHỀ NGHIỆP' : '06 · CAREER JOURNEY'}
        >
          <div className="flex h-full flex-col justify-between gap-2.5">
            <div>
              <h3 className="font-serif text-xl font-bold leading-tight text-[var(--ink-primary)] xl:text-2xl">
                {UI_COPY[lang].experience.title}
              </h3>
            </div>

            {/* Vertical editorial timeline */}
            <div className="relative space-y-2.5 pl-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-[2px] before:bg-gradient-to-b before:from-[#1F5068] before:via-[#3B7059] before:to-[#8F5F1A]">
              {TIMELINE.map((item, idx) => (
                <div
                  key={item.id}
                  className="relative rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-2.5 shadow-xs"
                >
                  <span
                    className={`absolute -left-[15px] top-3.5 h-2.5 w-2.5 rounded-full ring-4 ring-[var(--paper-bg)] ${
                      idx === 0
                        ? 'bg-[#1F5068]'
                        : idx === 1
                          ? 'bg-[#3B7059]'
                          : 'bg-[#8F5F1A]'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-bold text-[var(--accent-primary)]">
                      {item.period[lang]}
                    </span>
                    <span className="rounded-full bg-[var(--paper-tint)] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--ink-secondary)]">
                      {item.badge[lang]}
                    </span>
                  </div>
                  <h4 className="mt-0.5 flex items-center gap-1.5 font-display text-xs font-bold text-[var(--ink-primary)]">
                    <Briefcase size={13} weight="duotone" className="shrink-0 text-[var(--accent-primary)]" />
                    <span>{item.role[lang]}</span>
                  </h4>
                  <p className="mt-1 text-[11px] leading-snug text-[var(--ink-secondary)]">
                    {idx === 0
                      ? lang === 'vi'
                        ? 'Phát triển hệ thống Local/Retail, HRM (MebiHR), CRM, cổng BOD bằng .NET Core, PHP, React/Next.js, Azure OpenAI & quản trị Linux VPS/Docker.'
                        : 'Delivered enterprise Retail, HRM (MebiHR), CRM & BOD portals in .NET Core, PHP, React/Next.js, Azure OpenAI & Linux VPS/Docker.'
                      : idx === 1
                        ? lang === 'vi'
                          ? 'Tự thiết kế, lập trình & vận hành thực tế trang TMĐT bán giày dép (C#/.NET, PHP, SQL) song song tốt nghiệp Giỏi HUTECH.'
                          : 'Built and ran a live footwear e-commerce store (C#/.NET, PHP, SQL) while graduating with Distinction from HUTECH.'
                        : lang === 'vi'
                          ? 'Sửa chữa nâng cấp phần cứng PC/Laptop, thi công mạng LAN/Router/Switch & lắp đặt bảo trì Camera giám sát (CCTV).'
                          : 'Repaired PC/Laptop hardware, deployed structured LAN/Router/Switch networks, and installed remote-view CCTV systems.'}
                  </p>
                </div>
              ))}
            </div>

            {/* HUTECH Distinction Honor Plaque */}
            <div className="rounded-2xl border border-amber-500/30 bg-[var(--paper-tint-amber)] p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-[var(--accent-amber)]">
                    <GraduationCap size={18} weight="duotone" />
                  </span>
                  <div>
                    <p className="font-display text-xs font-bold text-[var(--ink-primary)]">
                      {PROFILE.education.school[lang]}
                    </p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      {PROFILE.education.degree[lang]}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                      {PROFILE.education.english[lang]}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-amber-500/20 px-2 py-1 font-mono text-xs font-bold text-[var(--accent-amber)]">
                  {PROFILE.education.gpa}
                </span>
              </div>
            </div>
          </div>
        </BookPageShell>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="12"
          chapterLabel={lang === 'vi' ? '06 · MA TRẬN KỸ NĂNG' : '06 · TECHNICAL MATRIX'}
        >
          <InteractiveSkillsPage
            lang={lang}
            filter={skillFilter}
            onChangeFilter={onChangeSkillFilter}
          />
        </BookPageShell>
      ),
    },

    /* =====================================================================
       SPREAD 6 (p.13–14): WORK ETHIC, INSTANT CONTACT & COLOPHON EDITION
       ===================================================================== */
    {
      index: 6,
      left: (
        <BookPageShell
          side="left"
          pageNumber="13"
          chapterLabel={lang === 'vi' ? '07 · THẾ MẠNH & LIÊN HỆ' : '07 · STRENGTHS & CONTACT'}
        >
          <InteractiveContactLeftPage lang={lang} />
        </BookPageShell>
      ),
      right: (
        <BookPageShell
          side="right"
          pageNumber="14"
          chapterLabel={lang === 'vi' ? '07 · TẢI CV & COLOPHON' : '07 · RESUME & COLOPHON'}
        >
          <div className="flex h-full flex-col justify-between gap-3">
            {/* Editorial Closing Invitation */}
            <div className="rounded-2xl border border-[var(--paper-border-strong)] bg-gradient-to-br from-[#FBF4E4] via-[#F7ECDA] to-[#EDE2CC] p-4 dark:from-[#261D15] dark:via-[#1F1813] dark:to-[#181B18]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--paper-card)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-primary)] shadow-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {lang === 'vi' ? 'CHƯƠNG CUỐI · SẴN SÀNG HỢP TÁC' : 'FINAL CHAPTER · READY TO COLLABORATE'}
              </span>
              <h3 className="mt-2 font-serif text-2xl font-bold leading-tight text-[var(--ink-primary)]">
                {lang === 'vi'
                  ? 'Cùng nhau xây dựng sản phẩm bền bỉ & hiệu quả'
                  : 'Let’s Build Resilient, High-Impact Systems Together'}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {lang === 'vi'
                  ? 'Nhấn gửi Email trực tiếp hoặc tải bản CV chuẩn PDF tiếng Việt / tiếng Anh mới nhất ngay bên dưới.'
                  : 'Reach out directly via email or download my latest Vietnamese / English PDF resume below.'}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <TactileButton
                  href={`mailto:${PROFILE.email}`}
                  variant="primary"
                  className="w-full !rounded-xl !py-2.5 text-xs"
                >
                  <EnvelopeSimple size={16} weight="bold" />
                  <span>{UI_COPY[lang].contact.sendEmail}</span>
                </TactileButton>
              </div>
            </div>

            {/* Dual PDF Resume Editions + GitHub */}
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <TactileButton
                  href={PROFILE.cvPaths.vi}
                  download
                  variant="secondary"
                  className="!rounded-xl !py-2.5 text-xs"
                >
                  <DownloadSimple size={15} weight="bold" className="text-[var(--accent-primary)]" />
                  <span>{lang === 'vi' ? 'CV Tiếng Việt (PDF)' : 'Vietnamese CV'}</span>
                </TactileButton>

                <TactileButton
                  href={PROFILE.cvPaths.en}
                  download
                  variant="secondary"
                  className="!rounded-xl !py-2.5 text-xs"
                >
                  <DownloadSimple size={15} weight="bold" className="text-[var(--accent-secondary)]" />
                  <span>{lang === 'vi' ? 'CV Tiếng Anh (PDF)' : 'English CV'}</span>
                </TactileButton>
              </div>

              <TactileButton
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                className="w-full !rounded-xl !py-2.5 text-xs"
              >
                <GithubLogo size={16} weight="fill" />
                <span>
                  {UI_COPY[lang].contact.githubLabel} (@{PROFILE.handle})
                </span>
                <ArrowUpRight size={14} weight="bold" />
              </TactileButton>
            </div>

            {/* Book Colophon & Return to Cover button */}
            <div className="space-y-2.5 border-t border-[var(--paper-border)] pt-3">
              <p className="font-mono text-[10px] leading-relaxed text-[var(--ink-muted)]">
                {UI_COPY[lang].contact.footerNote}
              </p>
              <TactileButton
                variant="ghost"
                onClick={() => onJumpToSpread(-1)}
                className="w-full !rounded-xl border border-[var(--paper-border)] !py-2 text-xs font-semibold"
              >
                <ArrowCounterClockwise size={15} weight="bold" className="text-[var(--accent-primary)]" />
                <span>{lang === 'vi' ? 'Lật ngược về Trang Bìa (Trang 01)' : 'Flip Back to Front Cover (p. 01)'}</span>
              </TactileButton>
            </div>
          </div>
        </BookPageShell>
      ),
    },
  ];
}
