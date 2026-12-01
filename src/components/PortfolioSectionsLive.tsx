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
import { ArrowUp, Mail, Lock, Phone, MapPin, GraduationCap, Briefcase } from 'lucide-react';
import Link from 'next/link';

interface PortfolioSectionsLiveProps {
  initialGithubData?: GitHubActivityData;
  initialLeetcodeData?: LeetCodeActivityData;
}

export default function PortfolioSectionsLive({
  initialGithubData,
  initialLeetcodeData,
}: PortfolioSectionsLiveProps) {
  const { profile, projects, skills, experience, certificates, dataSource } =
    useRealtimeData();

  const cleanedSkills = useMemo(() => cleanAndDeduplicateSkills(skills), [skills]);

  // Extract core coursework dynamically from real-time database skills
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
          'Computer Networks & Protocols',
          'Software Engineering (SDLC)',
        ];

  const githubUrl = sanitizeExternalUrl(profile.github_url) || 'https://github.com/technosaran';
  const linkedinUrl =
    sanitizeExternalUrl(profile.linkedin_url) || 'https://linkedin.com/in/saran-r-b2b1a5275';
  const leetcodeUrl =
    sanitizeExternalUrl(profile.leetcode_url) || 'https://leetcode.com/u/Saran-R/';

  return (
    <>
      {/* Hero Section */}
      <InteractiveHero
        profile={profile}
        leetcodeData={initialLeetcodeData}
      />

      {/* About Section */}
      <section id="about" className="py-14 md:py-20 border-b border-[#1b1f2b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              About
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Background, product focus, and 2027 engineering role availability.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Monogram Identity Card (4 cols) */}
            <div className="lg:col-span-4">
              <div
                aria-label="Saran R identity card"
                className="h-full min-h-[260px] rounded-2xl border border-[#1f2432] bg-[#0f1118] card-bevel p-6 flex flex-col items-center justify-center text-center gap-4"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 to-sky-500/10 shadow-[0_0_24px_rgba(16,185,129,0.12)]">
                  <span className="font-mono text-2xl font-bold tracking-tight text-emerald-400">
                    SR
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-base font-semibold tracking-tight text-zinc-100">
                    {profile.full_name === 'SARAN R' ? 'Saran R' : profile.full_name || 'Saran R'}
                  </p>
                  <p className="text-xs font-mono text-emerald-400">
                    B.Tech AI &amp; ML · Class of 2027
                  </p>
                  <p className="text-[11px] font-mono text-zinc-400">
                    {profile.college || 'Panimalar Engineering College'}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-mono text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Open to 2026/2027 Opportunities</span>
                </div>
              </div>
            </div>

            {/* Bio & Focus (8 cols) */}
            <div className="lg:col-span-8 rounded-2xl border border-[#1f2432] bg-[#0f1118] card-bevel p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4 text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
                <p>
                  I am a final-year B.Tech Artificial Intelligence &amp; Machine Learning student at Panimalar Engineering College (2023–2027). I build full-stack web applications and applied machine learning products—including arthaX, a personal financial management terminal, and Orion Algo, an algorithmic problem-solving and data structures collection—alongside computer vision and NLP pipelines.
                </p>
                <p>
                  Across my projects and internships, I work with TypeScript, Next.js, PostgreSQL, Python, PyTorch, and AWS to take systems from database schema and model training to live deployment. I am currently seeking fresher Software Engineer or AI/ML Engineer roles in Chennai, Bengaluru, or remote.
                </p>
              </div>

              <div className="pt-4 border-t border-[#1b1f2b] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                <div className="rounded-xl border border-[#1d2232] bg-[#121520] px-3.5 py-2.5 flex items-center gap-2.5 text-zinc-300">
                  <GraduationCap className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>B.Tech AI &amp; ML (2023–2027)</span>
                </div>
                <div className="rounded-xl border border-[#1d2232] bg-[#121520] px-3.5 py-2.5 flex items-center gap-2.5 text-zinc-300">
                  <Briefcase className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>SWE / AI-ML Fresher Roles</span>
                </div>
                <div className="rounded-xl border border-[#1d2232] bg-[#121520] px-3.5 py-2.5 flex items-center gap-2.5 text-zinc-300">
                  <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Chennai · Bengaluru · Remote</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="projects" className="py-14 md:py-20 border-b border-[#1b1f2b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
                Featured Projects
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#222838] bg-[#121520] px-2 py-0.5 text-[11px] font-mono text-zinc-400">
                {projects.length} {projects.length === 1 ? 'project' : 'projects'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Full-stack platforms, computer vision pipelines, and natural language processing applications.
            </p>
          </div>

          <ProjectsShowcase projects={projects} />
        </div>
      </section>

      {/* Experience & Education Section */}
      <section id="experience" className="py-14 md:py-20 border-b border-[#1b1f2b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
                Experience &amp; Education
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#222838] bg-[#121520] px-2 py-0.5 text-[11px] font-mono text-zinc-400">
                {experience.length} {experience.length === 1 ? 'role' : 'roles'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Hands-on engineering internships, cloud infrastructure deployments, and core academic foundations.
            </p>
          </div>
          <ExperienceTimeline
            experience={experience}
            profile={profile}
            displayedCoursework={displayedCoursework}
          />
        </div>
      </section>

      {/* Technical Skills Section */}
      <section id="skills" className="py-14 md:py-20 border-b border-[#1b1f2b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
                Technical Tooling
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#222838] bg-[#121520] px-2 py-0.5 text-[11px] font-mono text-zinc-400">
                {cleanedSkills.length} skills tracked
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Core technologies used in production applications, deep learning architectures, and cloud deployments.
            </p>
          </div>

          <SkillsNucleus skills={cleanedSkills} />
        </div>
      </section>

      {/* Engineering Activity Section (GitHub & LeetCode) */}
      <section id="activity" className="py-14 md:py-20 border-b border-[#1b1f2b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Activity &amp; Problem Solving
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Open-source contributions on GitHub and algorithmic problem-solving on LeetCode.
            </p>
          </div>

          <ActivityShowcase
            initialGithubData={initialGithubData}
            initialLeetcodeData={initialLeetcodeData}
          />
        </div>
      </section>

      {/* Certifications Section */}
      <section id="certifications" className="py-14 md:py-20 border-b border-[#1b1f2b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
                Certifications
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#222838] bg-[#121520] px-2 py-0.5 text-[11px] font-mono text-zinc-400">
                {certificates.length} verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Professional certifications across cloud computing, machine learning, and software development.
            </p>
          </div>

          <CertificatesShowcase certificates={certificates} />
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Get in Touch
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Open to full-time software engineering roles, AI/ML opportunities, and collaborative discussions.
            </p>
          </div>
          <ContactSection profile={profile} />
        </div>
      </section>

      {/* Compact Minimal Footer */}
      <footer className="border-t border-[#1b1f2b] bg-[#090a0f] py-7 text-xs text-zinc-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1.5 text-zinc-400 text-xs">
            <span>© {new Date().getFullYear()}</span>
            <Link
              href="/"
              className="font-semibold text-zinc-200 tracking-tight hover:text-emerald-400 transition-colors"
            >
              {profile.full_name === 'SARAN R' ? 'Saran R' : profile.full_name || 'Saran R'}
            </Link>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dataSource === 'database' ? 'bg-emerald-400' : 'bg-zinc-400'
                }`}
              />
              <span>
                {dataSource === 'database' ? 'Neon Postgres' : 'Fallback Snapshot'}
              </span>
            </span>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <Link href="/privacy" className="text-zinc-400 hover:text-emerald-400 transition-colors">
              Privacy Policy
            </Link>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <Link href="/terms" className="text-zinc-400 hover:text-emerald-400 transition-colors">
              Terms
            </Link>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <Link
              href="/admin"
              prefetch={false}
              className="text-zinc-400 hover:text-emerald-400 transition-colors inline-flex items-center gap-1 text-[11px] font-mono"
              title="Admin Portal"
            >
              <Lock className="h-2.5 w-2.5" />
              <span>Admin</span>
            </Link>
          </div>

          <div className="flex items-center gap-1">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/40 transition-colors"
              title="GitHub"
              aria-label="GitHub profile"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-sky-400 hover:bg-zinc-800/40 transition-colors"
              title="LinkedIn"
              aria-label="LinkedIn profile"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-amber-400 hover:bg-zinc-800/40 transition-colors"
              title="LeetCode"
              aria-label="LeetCode profile"
            >
              <LeetCodeIcon className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800/40 transition-colors"
              title={`Email ${profile.email}`}
              aria-label="Send email"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href={`tel:${profile.phone.replace(/\s+/g, '')}`}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-sky-300 hover:bg-zinc-800/40 transition-colors sm:hidden"
              title={`Call ${profile.phone}`}
              aria-label="Call phone number"
            >
              <Phone className="h-4 w-4" />
            </a>
          </div>

          <a
            href="#home"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-mono text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40 transition-colors whitespace-nowrap"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </>
  );
}