import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Layers, CheckCircle2, Mail } from 'lucide-react';
import { getCachedPortfolioData } from '@/lib/data/portfolio-cache';
import {
  findProjectBySlug,
  getProjectDomainTag,
  getProjectDomainTheme,
  slugifyProjectTitle,
} from '@/lib/projects';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import {
  DEFAULT_SITE_LOCALE,
  DEFAULT_TWITTER_HANDLE,
  buildSubpageJsonLd,
  normalizeDashes,
  normalizeDisplayName,
  truncateAtWordBoundary,
} from '@/lib/seo';
import { getSiteUrl } from '@/lib/site';
import { GithubIcon, LinkedinIcon, LeetCodeIcon } from '@/components/SocialIcons';
import BrandLogo from '@/components/BrandLogo';

export const revalidate = 60;

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { profile, projects } = await getCachedPortfolioData();
  const project = findProjectBySlug(projects, slug);

  if (!project) {
    return {
      title: 'Project Not Found',
      robots: { index: false, follow: true },
    };
  }

  const authorName = normalizeDisplayName(profile.full_name);
  const title = normalizeDashes(project.title);
  const description = truncateAtWordBoundary(project.description, 160);
  const canonicalSlug = slugifyProjectTitle(project.title);

  return {
    title,
    description,
    keywords: [title, ...(project.tech_stack || []), authorName, 'Software Engineering'],
    alternates: {
      canonical: `/projects/${canonicalSlug}`,
    },
    openGraph: {
      type: 'article',
      locale: DEFAULT_SITE_LOCALE,
      title: `${title} | ${authorName}`,
      description,
      url: `/projects/${canonicalSlug}`,
      siteName: `${authorName} | Developer Portfolio`,
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${title} | ${authorName}`,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${authorName}`,
      description,
      creator: DEFAULT_TWITTER_HANDLE,
      site: DEFAULT_TWITTER_HANDLE,
      images: ['/twitter-image'],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const { profile, projects } = await getCachedPortfolioData();
  const project = findProjectBySlug(projects, slug);

  if (!project) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const authorName = normalizeDisplayName(profile.full_name);
  const title = normalizeDashes(project.title);
  const description = normalizeDashes(project.description);
  const highlights = (project.highlights || []).map(normalizeDashes);
  const domainTag = getProjectDomainTag(project);
  const theme = getProjectDomainTheme(domainTag);
  const githubHref = sanitizeExternalUrl(project.github_url);
  const liveHref = sanitizeExternalUrl(project.live_url);
  const canonicalSlug = slugifyProjectTitle(project.title);
  const profileGithubUrl = sanitizeExternalUrl(profile.github_url) || 'https://github.com/technosaran';
  const profileLinkedinUrl =
    sanitizeExternalUrl(profile.linkedin_url) || 'https://linkedin.com/in/saran-r-b2b1a5275';
  const profileLeetcodeUrl =
    sanitizeExternalUrl(profile.leetcode_url) || 'https://leetcode.com/u/techno_saran/';

  const subpageJsonLd = buildSubpageJsonLd({
    path: `/projects/${canonicalSlug}`,
    title,
    description,
    siteUrl,
  });

  const projectJsonLd = {
    ...subpageJsonLd,
    '@graph': [
      ...(subpageJsonLd['@graph'] as Array<Record<string, unknown>>),
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${siteUrl}/projects/${canonicalSlug}#software`,
        name: title,
        description,
        programmingLanguage: project.tech_stack,
        keywords: project.tech_stack.join(', '),
        ...(githubHref ? { codeRepository: githubHref } : {}),
        ...(liveHref ? { url: liveHref } : {}),
        author: { '@id': `${siteUrl}/#person` },
      },
    ],
  };

  const otherProjects = projects.filter((p) => p.id !== project.id).slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-[#08090f] text-zinc-100 selection:bg-cyan-500/25 selection:text-cyan-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <header className="border-b border-[#1b2132] bg-[#08090f]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 sm:px-8 h-16">
          <Link
            href="/#projects"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-zinc-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Projects</span>
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-xs font-mono text-cyan-300 hover:text-cyan-200 transition-colors"
          >
            {authorName} Portfolio
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 space-y-10">
        {/* Hero Card */}
        <article className="relative overflow-hidden rounded-2xl border border-[#20263b] bg-gradient-to-b from-[#111524] to-[#0c0f19] card-bevel p-6 sm:p-8 space-y-6">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.topBar}`}
          />

          <div className="space-y-3">
            <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-mono font-medium ${theme.badge}`}>
              {normalizeDashes(domainTag)}
            </span>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
              {description}
            </p>
          </div>

          {(liveHref || githubHref) && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-4 py-2 text-xs sm:text-sm font-semibold transition-all"
                >
                  <span>Open Live Demo</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}

              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#262e45] bg-[#0b0e17] hover:border-cyan-400/50 hover:text-cyan-200 px-4 py-2 text-xs sm:text-sm font-medium text-zinc-200 transition-colors"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Inspect Source Code</span>
                </a>
              )}
            </div>
          )}
        </article>

        {/* Tech Stack & Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 rounded-2xl border border-[#20263b] bg-[#0e111b] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
              <Layers className="h-4 w-4" />
              <h2>Technology Stack</h2>
            </div>

            {project.tech_stack && project.tech_stack.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {project.tech_stack.map((tech, techIdx) => (
                  <span
                    key={`${tech}-${techIdx}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#232b42] bg-[#0b0d16] px-3 py-1.5 text-xs font-mono text-zinc-200"
                  >
                    <BrandLogo name={tech} size={16} badgeVariant="none" alt="" />
                    <span>{normalizeDashes(tech)}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-400">Stack details available in repository.</p>
            )}
          </section>

          <section className="lg:col-span-7 rounded-2xl border border-[#20263b] bg-[#0e111b] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <h2>Engineering Highlights &amp; Architecture</h2>
            </div>

            {highlights.length > 0 ? (
              <ul className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                {highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${theme.bulletDot}`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
            )}
          </section>
        </div>

        {/* Other Projects */}
        {otherProjects.length > 0 && (
          <section className="space-y-4 pt-2">
            <h2 className="text-base font-semibold text-white">More Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {otherProjects.map((other) => {
                const otherSlug = slugifyProjectTitle(other.title);
                const otherDomain = getProjectDomainTag(other).split(' · ')[0];
                return (
                  <Link
                    key={other.id}
                    href={`/projects/${otherSlug}`}
                    className="group rounded-xl border border-[#20263b] bg-[#0e111b] hover:border-cyan-400/40 p-4 space-y-2 transition-colors"
                  >
                    <span className="text-[11px] font-mono text-cyan-300 block">
                      {otherDomain}
                    </span>
                    <h3 className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors">
                      {normalizeDashes(other.title)}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {normalizeDashes(other.description)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#1b2132] bg-[#07080d] py-8 text-xs text-zinc-400">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="text-zinc-200 font-medium">© {new Date().getFullYear()} {authorName}</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/" className="py-2 hover:text-cyan-300 transition-colors">
              Portfolio
            </Link>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/#projects" className="py-2 hover:text-cyan-300 transition-colors">
              All Projects
            </Link>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/privacy" className="py-2 hover:text-cyan-300 transition-colors">
              Privacy
            </Link>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/terms" className="py-2 hover:text-cyan-300 transition-colors">
              Terms
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={profileGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-cyan-300 transition-colors"
              aria-label="GitHub profile"
              title="GitHub"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={profileLinkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-sky-400 transition-colors"
              aria-label="LinkedIn profile"
              title="LinkedIn"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={profileLeetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-amber-400 transition-colors"
              aria-label="LeetCode profile"
              title="LeetCode"
            >
              <LeetCodeIcon className="h-4 w-4" />
            </a>
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-rose-400 transition-colors"
                aria-label="Send email"
                title={`Email ${profile.email}`}
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
