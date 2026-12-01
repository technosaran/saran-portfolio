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
import { ArrowUp, Mail } from 'lucide-react';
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
    sanitizeExternalUrl(profile.leetcode_url) || 'https://leetcode.com/u/Saran-R/';

  return (
    <>
      <InteractiveHero profile={profile} />

      {/* About */}
      <section id="about" className="py-12 sm:py-16 border-b border-[#1e222d]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
            About
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8 space-y-4 text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
              <p>
                I study Artificial Intelligence &amp; Machine Learning (B.Tech, 2023–2027) at Panimalar Engineering College in Chennai, alongside core computer science coursework in data structures, object-oriented programming in Java, databases, and operating systems.
              </p>
              <p>
                Day to day, I work with Java for problem solving and object-oriented code, TypeScript, React, Next.js, and PostgreSQL for web applications, and Python (PyTorch, OpenCV, Scikit-Learn, and SpaCy) for computer vision and NLP coursework projects.
              </p>
              <p>
                Right now I am iterating on arthaX, a personal financial tracking web app backed by PostgreSQL with Row Level Security, while practicing algorithmic problem solving and SQL queries. I am looking for entry-level Software Engineer, Java Developer, Full-Stack Developer, or AI/ML internships and 2027 graduate roles.
              </p>
            </div>

            <dl className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#1e222d] pt-5 lg:pt-0 lg:pl-8 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-zinc-500">Degree</dt>
                <dd className="text-zinc-200 mt-0.5">{profile.degree}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">College</dt>
                <dd className="text-zinc-200 mt-0.5">{profile.college} ({profile.graduation_year})</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Focus Areas</dt>
                <dd className="text-zinc-200 mt-0.5">Java, Full-Stack Web (Next.js / PostgreSQL), Applied ML</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Looking For</dt>
                <dd className="text-zinc-200 mt-0.5">SWE / Java / Full-Stack / AI-ML Internships &amp; 2027 Roles</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Projects — Primary Visual Focus */}
      <section id="projects" className="py-12 sm:py-16 border-b border-[#1e222d]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
              Projects
            </h2>
            <p className="text-sm text-zinc-400">
              Selected web applications and applied machine learning work.
            </p>
          </div>

          <ProjectsShowcase projects={projects} />
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="py-12 sm:py-16 border-b border-[#1e222d]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
            Skills
          </h2>

          <SkillsNucleus skills={cleanedSkills} />
        </div>
      </section>

      {/* Experience & Education */}
      <section id="experience" className="py-12 sm:py-16 border-b border-[#1e222d]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
            Experience &amp; Education
          </h2>

          <ExperienceTimeline
            experience={experience}
            profile={profile}
            displayedCoursework={displayedCoursework}
          />
        </div>
      </section>

      {/* Certifications */}
      <section id="certifications" className="py-12 sm:py-16 border-b border-[#1e222d]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
              Certifications
            </h2>
            <p className="text-sm text-zinc-400">
              Completed coursework and technical programs.
            </p>
          </div>

          <CertificatesShowcase certificates={certificates} />
        </div>
      </section>

      {/* GitHub & LeetCode Activity — Placed below Projects, Skills, and Experience */}
      <section id="activity" className="py-12 sm:py-16 border-b border-[#1e222d]">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
            GitHub &amp; LeetCode
          </h2>

          <ActivityShowcase
            initialGithubData={initialGithubData}
            initialLeetcodeData={initialLeetcodeData}
          />
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
            Contact
          </h2>

          <ContactSection profile={profile} />
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[#1e222d] py-8 text-xs text-zinc-500">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span>© {new Date().getFullYear()} Saran R</span>
            <span aria-hidden="true">·</span>
            <Link href="/privacy" className="hover:text-zinc-200 transition-colors">
              Privacy
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/terms" className="hover:text-zinc-200 transition-colors">
              Terms
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/admin" prefetch={false} className="hover:text-zinc-200 transition-colors">
              Admin
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition-colors"
              aria-label="GitHub profile"
              title="GitHub"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition-colors"
              aria-label="LinkedIn profile"
              title="LinkedIn"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition-colors"
              aria-label="LeetCode profile"
              title="LeetCode"
            >
              <LeetCodeIcon className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="hover:text-zinc-200 transition-colors"
              aria-label="Send email"
              title={`Email ${profile.email}`}
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href="#home"
              className="inline-flex items-center gap-1 hover:text-zinc-200 transition-colors ml-2"
            >
              <span>Top</span>
              <ArrowUp className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
