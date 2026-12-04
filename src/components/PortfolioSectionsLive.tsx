'use client';

import React, { useMemo } from 'react';
import InteractiveHero from '@/components/InteractiveHero';
import ProjectsShowcase from '@/components/ProjectsShowcase';
import ExperienceTimeline from '@/components/ExperienceTimeline';
import SkillsNucleus, { cleanAndDeduplicateSkills } from '@/components/SkillsNucleus';
import CertificatesShowcase from '@/components/CertificatesShowcase';
import ActivityShowcase from '@/components/ActivityShowcase';
import ContactSection from '@/components/ContactSection';
import { GithubIcon, LinkedinIcon, LeetCodeIcon } from '@/components/SocialIcons';
import { useRealtimeData } from '@/components/RealtimePortfolioProvider';
import { GitHubActivityData } from '@/services/github.service';
import { LeetCodeActivityData } from '@/services/leetcode.service';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { normalizeDashes } from '@/lib/seo';
import { ArrowUp, Mail, GraduationCap, Compass, Code2, Briefcase } from 'lucide-react';
import Link from 'next/link';

interface PortfolioSectionsLiveProps {
  initialGithubData?: GitHubActivityData;
  initialLeetcodeData?: LeetCodeActivityData;
}

export default function PortfolioSectionsLive({
  initialGithubData,
  initialLeetcodeData,
}: PortfolioSectionsLiveProps) {
  const { profile, projects, skills, experience, certificates } = useRealtimeData();

  const cleanedSkills = useMemo(() => cleanAndDeduplicateSkills(skills), [skills]);

  const coreCoursework = cleanedSkills
    .filter((s) => s.category === 'Core CS Fundamentals')
    .map((s) => s.name);
  const displayedCoursework =
    coreCoursework.length > 0
      ? coreCoursework
      : [
          'Data Structures & Algorithms',
          'Object-Oriented Programming (Java)',
          'Database Management Systems (DBMS)',
          'Operating Systems',
          'Computer Networks',
          'Software Engineering',
        ];

  const githubUrl = sanitizeExternalUrl(profile.github_url) || 'https://github.com/technosaran';
  const linkedinUrl =
    sanitizeExternalUrl(profile.linkedin_url) || 'https://linkedin.com/in/saran-r-b2b1a5275';
  const leetcodeUrl =
    sanitizeExternalUrl(profile.leetcode_url) || 'https://leetcode.com/u/techno_saran/';

  return (
    <>
      <InteractiveHero profile={profile} />

      {/* 01 // About */}
      <section id="about" aria-labelledby="about-heading" className="py-16 sm:py-20 border-b border-[#1b2132]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-sky-400">
                <span className="h-1.5 w-4 rounded-sm bg-sky-400" aria-hidden="true" />
                01 · About Me
              </span>
              <h2 id="about-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                How I think &amp; build
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-4 text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
              {profile.headline && (
                <p className="text-base font-medium text-zinc-100 leading-snug">
                  {normalizeDashes(profile.headline)}
                </p>
              )}
              <p>
                {normalizeDashes(
                  profile.bio ||
                    `I study ${profile.degree || 'Artificial Intelligence & Machine Learning'} (${profile.graduation_year || '2023 - 2027'}) at ${profile.college || 'Panimalar Engineering College'} in ${profile.location || 'Chennai, Tamil Nadu'}, building full-stack TypeScript systems, Java OOP/DSA solutions, and applied ML pipelines.`
                )}
              </p>
              <p>
                Day to day, I split my focus across{' '}
                <span className="text-amber-300">Java</span> for DSA and object-oriented systems,{' '}
                <span className="text-cyan-300">TypeScript, React, Next.js &amp; PostgreSQL</span> for web products, and{' '}
                <span className="text-emerald-300">Python (PyTorch, OpenCV, Scikit-Learn, SpaCy)</span> for computer vision and NLP pipelines.
              </p>
            </div>

            {/* At-a-Glance Cards */}
            <dl className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 text-sm">
              <div className="rounded-xl border border-[#22293e] bg-[#0e111b] p-4 border-l-2 border-l-sky-400 card-bevel">
                <dt className="flex items-center gap-2 text-xs font-mono text-sky-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Degree &amp; College</span>
                </dt>
                <dd className="text-zinc-100 font-medium mt-1">{normalizeDashes(profile.degree)}</dd>
                <dd className="text-xs text-zinc-400 mt-0.5">
                  {normalizeDashes(profile.college)} · {normalizeDashes(profile.graduation_year)}
                </dd>
              </div>

              <div className="rounded-xl border border-[#22293e] bg-[#0e111b] p-4 border-l-2 border-l-cyan-400 card-bevel">
                <dt className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Core Stack</span>
                </dt>
                <dd className="text-zinc-100 mt-1">
                  {normalizeDashes(profile.title || 'Java, Next.js / TypeScript, PostgreSQL & Applied ML')}
                </dd>
              </div>

              <div className="rounded-xl border border-[#22293e] bg-[#0e111b] p-4 border-l-2 border-l-emerald-400 card-bevel">
                <dt className="flex items-center gap-2 text-xs font-mono text-emerald-300">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>Target Roles</span>
                </dt>
                <dd className="text-zinc-100 mt-1">SWE / Java / Full-Stack / AI-ML Internships &amp; 2027 Roles</dd>
              </div>

              <div className="rounded-xl border border-[#22293e] bg-[#0e111b] p-4 border-l-2 border-l-amber-400 card-bevel">
                <dt className="flex items-center gap-2 text-xs font-mono text-amber-300">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Based In</span>
                </dt>
                <dd className="text-zinc-100 mt-1">{normalizeDashes(profile.location || 'Chennai, Tamil Nadu')} (IST)</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 02 // Projects */}
      <section id="projects" aria-labelledby="projects-heading" className="py-16 sm:py-20 border-b border-[#1b2132]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
              <span className="h-1.5 w-4 rounded-sm bg-emerald-400" aria-hidden="true" />
              02 · Projects
            </span>
            <h2 id="projects-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Things I&apos;ve built
            </h2>
            <p className="text-sm text-zinc-400">
              Full-stack web apps, computer vision, and NLP systems built end to end.
            </p>
          </div>

          <ProjectsShowcase projects={projects} />
        </div>
      </section>

      {/* 03 // Skills */}
      <section id="skills" aria-labelledby="skills-heading" className="py-16 sm:py-20 border-b border-[#1b2132]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-7">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400">
              <span className="h-1.5 w-4 rounded-sm bg-cyan-400" aria-hidden="true" />
              03 · Technical Stack
            </span>
            <h2 id="skills-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Tools &amp; technologies
            </h2>
          </div>

          <SkillsNucleus skills={cleanedSkills} />
        </div>
      </section>

      {/* 04 // Experience & Education */}
      <section id="experience" aria-labelledby="experience-heading" className="py-16 sm:py-20 border-b border-[#1b2132]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-amber-400">
              <span className="h-1.5 w-4 rounded-sm bg-amber-400" aria-hidden="true" />
              04 · Experience &amp; Education
            </span>
            <h2 id="experience-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Where I&apos;ve learned &amp; shipped
            </h2>
          </div>

          <ExperienceTimeline
            experience={experience}
            profile={profile}
            displayedCoursework={displayedCoursework}
          />
        </div>
      </section>

      {/* 05 // Certifications */}
      <section id="certifications" aria-labelledby="certifications-heading" className="py-16 sm:py-20 border-b border-[#1b2132]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-teal-400">
              <span className="h-1.5 w-4 rounded-sm bg-teal-400" aria-hidden="true" />
              05 · Certifications
            </span>
            <h2 id="certifications-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Courses &amp; credentials
            </h2>
            <p className="text-sm text-zinc-400">
              Verified programs across Java, cloud infrastructure, and applied AI.
            </p>
          </div>

          <CertificatesShowcase certificates={certificates} />
        </div>
      </section>

      {/* 06 // GitHub & LeetCode Activity */}
      <section id="activity" aria-labelledby="activity-heading" className="py-16 sm:py-20 border-b border-[#1b2132]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-orange-400">
              <span className="h-1.5 w-4 rounded-sm bg-orange-400" aria-hidden="true" />
              06 · Coding Activity
            </span>
            <h2 id="activity-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              GitHub &amp; LeetCode pulse
            </h2>
          </div>

          <ActivityShowcase
            initialGithubData={initialGithubData}
            initialLeetcodeData={initialLeetcodeData}
          />
        </div>
      </section>

      {/* 07 // Contact */}
      <section id="contact" aria-labelledby="contact-heading" className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-rose-400">
              <span className="h-1.5 w-4 rounded-sm bg-rose-400" aria-hidden="true" />
              07 · Contact
            </span>
            <h2 id="contact-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Let&apos;s build something
            </h2>
          </div>

          <ContactSection profile={profile} />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1b2132] bg-[#07080d] py-8 text-xs text-zinc-400">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span suppressHydrationWarning className="text-zinc-200 font-medium">© {new Date().getFullYear()} Saran R</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/privacy" className="py-2 hover:text-cyan-300 transition-colors">
              Privacy
            </Link>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/terms" className="py-2 hover:text-cyan-300 transition-colors">
              Terms
            </Link>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <Link href="/admin" prefetch={false} className="py-2 hover:text-emerald-300 transition-colors">
              Admin
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-cyan-300 transition-colors"
              aria-label="GitHub profile"
              title="GitHub"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-sky-400 transition-colors"
              aria-label="LinkedIn profile"
              title="LinkedIn"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-amber-400 transition-colors"
              aria-label="LeetCode profile"
              title="LeetCode"
            >
              <LeetCodeIcon className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/[0.04] hover:text-rose-400 transition-colors"
              aria-label="Send email"
              title={`Email ${profile.email}`}
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href="#home"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#22293e] bg-[#0e111b] px-3 py-2 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors ml-1"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
