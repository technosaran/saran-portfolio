'use client';

import { ArrowUpRight } from 'lucide-react';
import { GithubIcon } from './SocialIcons';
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

interface StructuredProjectCopy {
  problem: string;
  implementation: string[];
}

function getEditorialProjectCopy(project: Project): StructuredProjectCopy {
  const lower = (project.title || '').toLowerCase();

  if (lower.includes('arthax')) {
    return {
      problem:
        'Tracking investments, cash balances, and net worth across accounts usually requires spreadsheets or fragmented apps.',
      implementation: [
        'Built a Next.js App Router and TypeScript web interface organized around a dark financial ledger.',
        'Defined PostgreSQL tables in Supabase and added Row Level Security (RLS) policies so each user accesses only their own financial records.',
        'Implemented parsing and CRUD workflows for holdings, transactions, and portfolio summaries.',
      ],
    };
  }

  if (lower.includes('object detection')) {
    return {
      problem:
        'Identifying multiple objects across continuous video frames requires balancing model accuracy with responsive frame-by-frame processing.',
      implementation: [
        'Wrote a Python capture loop using OpenCV to read webcam and video frames and render bounding boxes with class labels.',
        'Integrated PyTorch inference to run pre-trained object detection weights across incoming frames and tuned confidence thresholds to reduce false positives.',
      ],
    };
  }

  if (lower.includes('ner') || lower.includes('named entity')) {
    return {
      problem:
        'Extracting structured fields like people, organizations, locations, and dates from raw unstructured text manually does not scale.',
      implementation: [
        'Built a text preprocessing and entity-extraction pipeline in Python using SpaCy and Scikit-Learn.',
        'Configured tokenization, stop-word filtering, and named-entity tagging to classify entity spans cleanly for downstream inspection.',
      ],
    };
  }

  return {
    problem: project.description,
    implementation: project.highlights && project.highlights.length > 0 ? project.highlights : [],
  };
}

interface ProjectsShowcaseProps {
  projects: Project[];
}

export default function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  if (!projects || projects.length === 0) {
    return (
      <div className="border-t border-[#1e222d] py-8 text-sm text-zinc-400">
        No projects published yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#1e222d] border-t border-[#1e222d]">
      {projects.map((project, index) => {
        const domainTag = getProjectDomainTag(project).split(' · ')[0];
        const githubHref = sanitizeExternalUrl(project.github_url);
        const liveHref = sanitizeExternalUrl(project.live_url);
        const copy = getEditorialProjectCopy(project);
        const isFirst = index === 0;

        return (
          <article key={project.id} className={isFirst ? 'py-8' : 'py-7'}>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100">
                    {project.title}
                  </h3>
                  <span className="text-xs text-zinc-500">· {domainTag}</span>
                </div>
              </div>

              {(githubHref || liveHref) && (
                <div className="flex items-center gap-4 text-xs sm:text-sm shrink-0 pt-1 sm:pt-0">
                  {liveHref && (
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 transition-colors"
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
                      className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white underline decoration-zinc-700 underline-offset-4 transition-colors"
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-3 max-w-2xl">
              <p className="text-sm text-zinc-300 leading-relaxed">
                <span className="text-zinc-400 font-medium">Problem: </span>
                {copy.problem}
              </p>

              {copy.implementation.length > 0 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
                    Implementation &amp; Contribution
                  </p>
                  <ul className="space-y-1.5 text-sm text-zinc-300 leading-relaxed">
                    {copy.implementation.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-zinc-500 mt-0.5 shrink-0">-</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.tech_stack && project.tech_stack.length > 0 && (
                <p className="pt-1 text-xs text-zinc-400 font-mono">
                  {project.tech_stack.join(' · ')}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
