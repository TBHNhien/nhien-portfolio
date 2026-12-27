import { useEffect } from 'react';
import { CheckCircle, Cpu, Stack, X } from '@phosphor-icons/react';
import { Lang, ProjectItem, UI_COPY } from '../data/portfolioData';
import { TactileButton } from './TactileButton';

const PROJECT_IMAGES: Record<ProjectItem['id'], string> = {
  mebihr: '/images/project-mebihr.jpg',
  'bod-crm': '/images/project-bod-crm.jpg',
  'apollo-ptx': '/images/project-retail-infra.jpg',
  'ecommerce-homelab': '/images/project-homelab.jpg',
};

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  lang: Lang;
  onClose: () => void;
}

export function ProjectDetailModal({ project, lang, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const copy = UI_COPY[lang].projects;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title[lang]}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md transition-opacity sm:p-6"
      onClick={onClose}
    >
      <div
        className="book-paper relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[var(--paper-border-strong)] shadow-[0_36px_90px_-20px_rgba(15,23,42,0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Inner scroll container keeping rounded outer frame pristine */}
        <div className="page-scroll flex-1 overflow-y-auto">
          {/* Top studio visual banner */}
          <div className="relative h-56 w-full overflow-hidden bg-slate-950 sm:h-64">
            <img
              src={PROJECT_IMAGES[project.id]}
              alt={project.title[lang]}
              loading="eager"
              decoding="sync"
              className="block h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/30 to-slate-950/15" />

            <TactileButton
              variant="icon"
              magnetic={false}
              onClick={onClose}
              aria-label={copy.closeBtn}
              className="!absolute right-4 top-4 !h-10 !w-10 !rounded-full !border-white/25 !bg-slate-950/75 !text-white backdrop-blur-md hover:!border-sky-400"
            >
              <X size={18} weight="bold" />
            </TactileButton>

            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <span
                  className="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm backdrop-blur-md"
                  style={{ backgroundColor: `${project.accentColor}D9` }}
                >
                  <Cpu size={13} weight="bold" />
                  {project.category[lang]}
                </span>
                <h3 className="font-serif text-xl font-bold leading-snug text-white sm:text-2xl">
                  {project.title[lang]}
                </h3>
              </div>
              <span className="rounded-full border border-white/20 bg-slate-950/75 px-3 py-1 font-mono text-[11px] text-slate-100 backdrop-blur-md">
                {project.period[lang]}
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-5 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-border)] pb-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-primary)]">
                <Stack size={15} weight="duotone" />
                {project.role[lang]}
              </span>
              <div className="flex flex-wrap gap-2">
                {project.metrics.map((m) => (
                  <span
                    key={m.value}
                    className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-tint)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--ink-primary)]"
                  >
                    <span className="text-[var(--ink-muted)]">{m.label[lang]}: </span>
                    {m.value}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {project.summary[lang]}
            </p>

            <div className="space-y-3 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-4 sm:p-5">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                {copy.highlightsTitle}
              </h4>
              <ul className="space-y-2.5">
                {project.highlights[lang].map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-primary)]"
                  >
                    <CheckCircle
                      size={18}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-[var(--accent-secondary)]"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                {copy.stackTitle}
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[var(--paper-border-strong)] bg-[var(--paper-card)] px-3 py-1 font-mono text-xs font-medium text-[var(--ink-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <TactileButton variant="primary" onClick={onClose} className="!rounded-full !px-5 !py-2.5 text-sm">
                {copy.closeBtn}
              </TactileButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
