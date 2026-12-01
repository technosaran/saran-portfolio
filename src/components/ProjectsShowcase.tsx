'use client';

import { ArrowUpRight, Star } from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import BrandLogo from './BrandLogo';
import { Project } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';

export function getProjectDomainTag(project: Project): string {
  const title = (project.title || '').toLowerCase();
  const desc = (project.description || '').toLowerCase();
  const stack = (project.tech_stack || []).map((t) => t.toLowerCase());

  const hasTech = (...terms: string[]) =>
    terms.some((term) => stack.some((s) => s.includes(term)) || title.includes(term) || desc.includes(term));

  if (hasTech('yolo', 'opencv', 'vision', 'detection', 'image', 'video')) {
    return 'Computer Vision · PyTorch';
  }
  if (hasTech('spacy', 'nlp', 'ner', 'transformer', 'bert', 'text', 'huggingface')) {
    return 'NLP · Scikit-Learn';
  }
  if (hasTech('aws', 'docker', 'cloud', 'kubernetes', 'ec2', 's3', 'infra')) {
    return 'Cloud Systems · AWS';
  }
  if (hasTech('next', 'react', 'postgres', 'drizzle', 'supabase', 'neon', 'full-stack', 'wealth')) {
    return 'Full-Stack · Next.js 16';
  }
  if (hasTech('pytorch', 'tensorflow', 'model', 'learning')) {
    return 'Deep Learning · PyTorch';
  }
  return 'Software Engineering';
}

interface DomainTheme {
  topBar: string;
  badge: string;
  bulletDot: string;
  cardGlow: string;
}

function getDomainTheme(domainTag: string): DomainTheme {
  if (domainTag.includes('Full-Stack')) {
    return {
      topBar: 'from-cyan-400 via-sky-400 to-emerald-400',
      badge: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
      bulletDot: 'bg-cyan-400',
      cardGlow: 'hover:border-cyan-400/40',
    };
  }
  if (domainTag.includes('Computer Vision')) {
    return {
      topBar: 'from-amber-400 via-orange-400 to-rose-400',
      badge: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
      bulletDot: 'bg-amber-400',
      cardGlow: 'hover:border-amber-400/40',
    };
  }
  if (domainTag.includes('NLP')) {
    return {
      topBar: 'from-violet-400 via-purple-400 to-sky-400',
      badge: 'border-violet-400/30 bg-violet-500/10 text-violet-300',
      bulletDot: 'bg-violet-400',
      cardGlow: 'hover:border-violet-400/40',
    };
  }
  if (domainTag.includes('Cloud')) {
    return {
      topBar: 'from-sky-400 via-blue-400 to-indigo-400',
      badge: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
      bulletDot: 'bg-sky-400',
      cardGlow: 'hover:border-sky-400/40',
    };
  }
  if (domainTag.includes('Deep Learning')) {
    return {
      topBar: 'from-rose-400 via-pink-400 to-amber-400',
      badge: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
      bulletDot: 'bg-rose-400',
      cardGlow: 'hover:border-rose-400/40',
    };
  }
  return {
    topBar: 'from-emerald-400 to-cyan-400',
    badge: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    bulletDot: 'bg-emerald-400',
    cardGlow: 'hover:border-emerald-400/40',
  };
}

interface StructuredProjectCopy {
  summary: string;
  highlights: string[];
}

function getEditorialProjectCopy(project: Project): StructuredProjectCopy {
  const lower = (project.title || '').toLowerCase();

  if (lower.includes('arthax')) {
    return {
      summary:
        'A personal wealth and financial ledger built to replace scattered spreadsheets with one dark-mode terminal for tracking holdings, cash flow, and net worth.',
      highlights: [
        'Next.js App Router & TypeScript interface designed around fast ledger navigation.',
        'PostgreSQL schema in Supabase secured with Row Level Security (RLS) so each account is strictly isolated.',
        'End-to-end parsing and CRUD flows for holdings, transactions, and portfolio summaries.',
      ],
    };
  }

  if (lower.includes('object detection')) {
    return {
      summary:
        'Real-time multi-object video detection pipeline balancing inference speed with clean frame-by-frame bounding box overlays.',
      highlights: [
        'Python + OpenCV capture loop reading webcam and video streams with live bounding boxes and class labels.',
        'PyTorch detection inference with tuned confidence thresholds to filter noisy predictions.',
      ],
    };
  }

  if (lower.includes('ner') || lower.includes('named entity')) {
    return {
      summary:
        'Automated text extraction pipeline that pulls people, organizations, locations, and dates out of raw unstructured documents.',
      highlights: [
        'Built with Python, SpaCy, and Scikit-Learn for preprocessing and entity classification.',
        'Configured tokenization, stop-word filtering, and span tagging for clean downstream inspection.',
      ],
    };
  }

  return {
    summary: project.description,
    highlights: project.highlights && project.highlights.length > 0 ? project.highlights : [],
  };
}

interface ProjectsShowcaseProps {
  projects: Project[];
}

export default function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  if (!projects || projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#232a3e] bg-[#0d1019] py-10 text-center text-sm text-zinc-400">
        No projects published yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {projects.map((project, index) => {
        const domainTag = getProjectDomainTag(project);
        const shortDomain = domainTag.split(' · ')[0];
        const theme = getDomainTheme(domainTag);
        const githubHref = sanitizeExternalUrl(project.github_url);
        const liveHref = sanitizeExternalUrl(project.live_url);
        const copy = getEditorialProjectCopy(project);
        const isFeatured = index === 0;

        return (
          <article
            key={project.id}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#20263b] bg-gradient-to-b from-[#111524] to-[#0c0f19] card-bevel transition-all duration-200 ${theme.cardGlow} ${
              isFeatured ? 'lg:col-span-2 p-6 sm:p-7' : 'p-6'
            }`}
          >
            {/* Colored top accent bar */}
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.topBar}`}
            />

            <div className={isFeatured ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start' : 'space-y-4'}>
              {/* Main Info */}
              <div className={isFeatured ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-mono font-medium ${theme.badge}`}>
                    {shortDomain}
                  </span>
                  {isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-mono text-emerald-300">
                      <Star className="h-3 w-3 fill-emerald-400/40" />
                      Featured Build
                    </span>
                  )}
                </div>

                <h3 className={`${isFeatured ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'} font-bold tracking-tight text-white leading-snug`}>
                  {project.title}
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {copy.summary}
                </p>

                {/* Tech Stack Chips with Brand Icons */}
                {project.tech_stack && project.tech_stack.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#232b42] bg-[#0b0d16] px-2.5 py-1 text-xs font-mono text-zinc-200"
                      >
                        <BrandLogo name={tech} size={15} badgeVariant="none" />
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Engineering Highlights */}
              {copy.highlights.length > 0 && (
                <div
                  className={
                    isFeatured
                      ? 'lg:col-span-5 rounded-xl border border-[#1d2438] bg-[#0a0d15]/80 p-4 sm:p-5 space-y-3'
                      : 'space-y-2.5 pt-1'
                  }
                >
                  <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    What went into it
                  </p>
                  <ul className="space-y-2 text-sm text-zinc-300 leading-relaxed">
                    {copy.highlights.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${theme.bulletDot}`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Links */}
            {(githubHref || liveHref) && (
              <div className="pt-5 mt-6 border-t border-[#1c2235] flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                {liveHref && (
                  <a
                    href={liveHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-3.5 py-1.5 text-xs font-semibold transition-all"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}

                {githubHref && (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#262e45] bg-[#0b0e17] hover:border-cyan-400/50 hover:text-cyan-200 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors"
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    <span>View Source</span>
                  </a>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
