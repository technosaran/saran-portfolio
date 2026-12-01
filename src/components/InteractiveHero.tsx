'use client';

import dynamic from 'next/dynamic';
import { ArrowUpRight } from 'lucide-react';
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
    <section id="home" className="pt-12 pb-10 sm:pt-16 sm:pb-14 border-b border-[#1e222d]">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex items-start gap-5">
            {/* Intentional personal monogram — no placeholder image */}
            <div
              aria-hidden="true"
              className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#2a303f] bg-[#111319] text-sm font-semibold tracking-tight text-zinc-200 mt-1"
            >
              SR
            </div>

            <div className="space-y-4 max-w-2xl">
              <div className="space-y-1.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-zinc-50">
                  {displayName}
                </h1>
                <p className="text-sm sm:text-base text-zinc-300 font-normal">
                  AI &amp; ML Engineering Student · Java &amp; Full-Stack Development
                </p>
                <p className="text-xs sm:text-sm text-zinc-400">
                  {profile.college || 'Panimalar Engineering College'} ({profile.graduation_year || '2023–2027'}) · {profile.location || 'Chennai, Tamil Nadu'}
                </p>
              </div>

              <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
                I&apos;m an undergraduate AI &amp; ML student interested in Java backend programming, full-stack web development, and applied machine learning. I enjoy building practical applications end to end—from relational database design to clean user interfaces.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 px-3.5 py-2 text-xs font-medium transition-colors"
                >
                  <span>Resume</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-300 hover:text-emerald-400 underline decoration-zinc-700 underline-offset-4 hover:decoration-emerald-400 transition-colors"
                >
                  <span>GitHub</span>
                </a>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-300 hover:text-emerald-400 underline decoration-zinc-700 underline-offset-4 hover:decoration-emerald-400 transition-colors"
                >
                  <span>Contact</span>
                </a>

                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <span>LinkedIn</span>
                </a>

                <a
                  href={leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <span>LeetCode</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <RobotCanvas />
          </div>
        </div>
      </div>
    </section>
  );
}
