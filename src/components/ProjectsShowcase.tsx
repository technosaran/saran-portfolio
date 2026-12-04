'use client';

import Link from 'next/link';
import { ArrowUpRight, Star, BookOpen } from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import BrandLogo from './BrandLogo';
import { Project } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { normalizeDashes } from '@/lib/seo';
import {
  getProjectDomainTag,
  getProjectDomainTheme,
  slugifyProjectTitle,
} from '@/lib/projects';

export { getProjectDomainTag };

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
        const theme = getProjectDomainTheme(domainTag);
        const githubHref = sanitizeExternalUrl(project.github_url);
        const liveHref = sanitizeExternalUrl(project.live_url);
        const slug = slugifyProjectTitle(project.title);
        const title = normalizeDashes(project.title);
        const description = normalizeDashes(project.description);
        const highlights = (project.highlights || []).map(normalizeDashes);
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
                  <Link
                    href={`/projects/${slug}`}
                    className="hover:text-cyan-200 transition-colors"
                  >
                    {title}
                  </Link>
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {description}
                </p>

                {/* Tech Stack Chips with Brand Icons */}
                {project.tech_stack && project.tech_stack.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {project.tech_stack.map((tech, techIdx) => (
                      <span
                        key={`${tech}-${techIdx}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#232b42] bg-[#0b0d16] px-2.5 py-1 text-xs font-mono text-zinc-200"
                      >
                        <BrandLogo name={tech} size={15} badgeVariant="none" alt="" />
                        <span>{normalizeDashes(tech)}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Engineering Highlights */}
              {highlights.length > 0 && (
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
                    {highlights.map((item, i) => (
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
            <div className="pt-5 mt-6 border-t border-[#1c2235] flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[42px] rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-3.5 py-1.5 text-xs font-semibold transition-all"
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
                  className="inline-flex items-center gap-1.5 min-h-[42px] rounded-lg border border-[#262e45] bg-[#0b0e17] hover:border-cyan-400/50 hover:text-cyan-200 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span>View Source</span>
                </a>
              )}

              <Link
                href={`/projects/${slug}`}
                className="inline-flex items-center gap-1.5 min-h-[42px] rounded-lg border border-[#262e45] bg-[#0b0e17] hover:border-emerald-400/50 hover:text-emerald-200 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Case Study</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
