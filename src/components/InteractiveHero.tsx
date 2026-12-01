'use client';

import dynamic from 'next/dynamic';
import { ArrowUpRight, Sparkles, Terminal, Layers } from 'lucide-react';
import { GithubIcon, LinkedinIcon, LeetCodeIcon } from './SocialIcons';
import { Profile } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';

const RobotCanvas = dynamic(() => import('./RobotCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] sm:h-[340px] lg:h-[380px]" aria-hidden="true" />,
});

interface InteractiveHeroProps {
  profile: Profile;
}

function formatDisplayName(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed || trimmed.toUpperCase() === 'SARAN R') {
    return 'Saran R';
  }
  return trimmed;
}

export default function InteractiveHero({ profile }: InteractiveHeroProps) {
  const displayName = formatDisplayName(profile.full_name);
  const githubUrl = sanitizeExternalUrl(profile.github_url) || 'https://github.com/technosaran';
  const linkedinUrl =
    sanitizeExternalUrl(profile.linkedin_url) || 'https://linkedin.com/in/saran-r-b2b1a5275';
  const leetcodeUrl =
    sanitizeExternalUrl(profile.leetcode_url) || 'https://leetcode.com/u/Saran-R/';

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pt-12 pb-14 sm:pt-16 sm:pb-20 border-b border-[#1b2132]"
    >
      {/* Subtle studio dot pattern & localized color wash */}
      <div className="pointer-events-none absolute inset-0 studio-dot-grid opacity-45" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-16 right-8 h-80 w-80 rounded-full bg-violet-500/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            {/* Human status pill */}
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#232b42] bg-[#0e121e]/90 px-3.5 py-1.5 text-xs text-zinc-300 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              <span className="font-medium text-emerald-300">Open to Internships &amp; 2027 SWE / AI-ML Roles</span>
              <span className="text-zinc-600" aria-hidden="true">·</span>
              <span className="text-zinc-400 font-mono text-[11px]">{profile.location || 'Chennai, IN'}</span>
            </div>

            <div className="space-y-3 max-w-2xl">
              <h1
                id="hero-heading"
                className="text-3xl sm:text-5xl lg:text-[3.1rem] font-bold tracking-tight text-white leading-[1.08]"
              >
                Hey, I&apos;m <span className="gradient-ink">{displayName}</span>.
              </h1>

              <p className="text-base sm:text-lg text-zinc-200 font-medium leading-snug">
                AI &amp; ML Engineering undergrad building{' '}
                <span className="text-cyan-300">full-stack web apps</span>,{' '}
                <span className="text-amber-300">Java systems</span>, and{' '}
                <span className="text-violet-300">applied ML pipelines</span>.
              </p>

              <p className="text-sm sm:text-[15px] text-zinc-400 leading-relaxed pt-1">
                Studying B.Tech in AI &amp; ML at {profile.college || 'Panimalar Engineering College'} ({profile.graduation_year || '2023–2027'}). I like taking ideas all the way from relational PostgreSQL schemas and backend APIs to clean, responsive interfaces and real-time computer vision models.
              </p>
            </div>

            {/* Domain Focus Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-amber-200 font-mono">
                <Terminal className="h-3.5 w-3.5 text-amber-400" />
                Java &amp; DSA
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-cyan-200 font-mono">
                <Layers className="h-3.5 w-3.5 text-cyan-400" />
                Next.js · TypeScript · Postgres
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 text-violet-200 font-mono">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                PyTorch · OpenCV · SpaCy
              </span>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="/resume.pdf"
                type="application/pdf"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View Saran R Resume (PDF)"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-[0_8px_24px_-6px_rgba(34,211,238,0.45)] transition-all"
              >
                <span>View Resume</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/35 bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-200 px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors"
              >
                <span>Get in Touch</span>
              </a>

              <div className="flex items-center gap-2 pl-1">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  title="GitHub"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#232a3e] bg-[#0e121d] hover:border-cyan-400/50 hover:text-cyan-300 px-3 py-2 text-xs text-zinc-300 transition-colors"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">GitHub</span>
                </a>

                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#232a3e] bg-[#0e121d] hover:border-sky-400/50 hover:text-sky-300 px-3 py-2 text-xs text-zinc-300 transition-colors"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">LinkedIn</span>
                </a>

                <a
                  href={leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LeetCode"
                  title="LeetCode"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#232a3e] bg-[#0e121d] hover:border-amber-400/50 hover:text-amber-300 px-3 py-2 text-xs text-zinc-300 transition-colors"
                >
                  <LeetCodeIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">LeetCode</span>
                </a>
              </div>
            </div>
          </div>

          {/* 3D Robot */}
          <div className="lg:col-span-5 relative">
            <div
              className="pointer-events-none absolute top-4 left-6 h-44 w-44 rounded-full bg-cyan-500/15 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-4 right-6 h-44 w-44 rounded-full bg-fuchsia-500/12 blur-3xl"
              aria-hidden="true"
            />
            <RobotCanvas />
          </div>
        </div>
      </div>
    </section>
  );
}
