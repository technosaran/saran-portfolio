'use client';

import { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  ArrowDown,
  GraduationCap,
  Download,
  MapPin,
  Clock,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, LeetCodeIcon } from './SocialIcons';
import { Profile } from '@/lib/neon/db';
import { LeetCodeActivityData } from '@/services/leetcode.service';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { useToast } from './Toast';

interface InteractiveHeroProps {
  profile: Profile;
  leetcodeData?: LeetCodeActivityData;
}

function formatHeroName(name?: string): string {
  if (!name) return 'Saran R';
  if (name.toUpperCase() === 'SARAN R') return 'Saran R';
  return name;
}

export default function InteractiveHero({
  profile,
  leetcodeData,
}: InteractiveHeroProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState<string>('IST (UTC+5:30)');

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('IST (UTC+5:30)');
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(profile.email);
        setCopied(true);
        toast('Email copied to clipboard', 'success');
        setTimeout(() => setCopied(false), 2000);
        return;
      }
    } catch {
      // fallback
    }

    try {
      if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = profile.email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        toast('Email copied to clipboard', 'success');
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      toast('Failed to copy email', 'error');
    }
  };

  const heroDisplayName = formatHeroName(profile.full_name);
  const githubUrl = sanitizeExternalUrl(profile.github_url) || 'https://github.com/technosaran';
  const linkedinUrl =
    sanitizeExternalUrl(profile.linkedin_url) || 'https://linkedin.com/in/saran-r-b2b1a5275';
  const leetcodeUrl =
    sanitizeExternalUrl(profile.leetcode_url) || 'https://leetcode.com/u/Saran-R/';

  const leetcodeSolved =
    leetcodeData?.source === 'live' && leetcodeData.totalSolved > 0
      ? leetcodeData.totalSolved
      : null;

  return (
    <section
      id="home"
      className="relative pt-10 pb-16 md:pt-16 md:pb-24 border-b border-[#1b1f2b] overflow-hidden"
    >
      {/* Subtle Technical Grid & Ambient Emerald/Sky Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-subtle-grid opacity-75 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[340px] rounded-full bg-emerald-500/[0.06] blur-[110px] -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-1/6 w-[440px] h-[300px] rounded-full bg-sky-500/[0.05] blur-[110px] -z-10"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl space-y-6">
            {/* Status & Live Local Context */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-mono font-medium text-emerald-300">
                <span className="inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                <span>Available for 2026/2027 Roles</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
                <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <span>{profile.location || 'Chennai, Tamil Nadu'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
                <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>{istTime}</span>
              </div>
            </div>

            {/* Direct Engineering Heading & Value Proposition */}
            <div className="space-y-3">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-emerald-400">
                {profile.title || 'AI & ML Engineering Student'}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.03em] leading-[1.12] text-zinc-50">
                <span className="text-gradient-emerald">{heroDisplayName}</span> — AI &amp; ML Student building full-stack &amp; applied ML systems.
              </h1>

              <p className="text-base sm:text-lg text-zinc-200 font-normal leading-relaxed">
                {profile.headline ||
                  'AI & ML Engineering Student | Java Developer | Full-Stack Developer'}
              </p>
            </div>

            {/* Grounded Narrative */}
            <p className="text-sm sm:text-[15px] text-zinc-400 leading-relaxed max-w-2xl font-normal">
              {profile.bio ||
                `Artificial Intelligence & Machine Learning engineering student at ${profile.college} (${
                  profile.graduation_year || '2023 - 2027'
                }). Building full-stack web apps with Next.js and PostgreSQL, training computer vision and NLP models with PyTorch, and deploying services on AWS.`}
            </p>

            {/* Academic Credential Badge */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#202636] bg-[#0e1119]/90 card-bevel px-3.5 py-2 text-zinc-300">
                <GraduationCap className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>
                  <strong className="font-medium text-zinc-100">{profile.college}</strong> ·{' '}
                  {profile.degree || 'B.Tech AI & ML'} ({profile.graduation_year})
                </span>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="#projects"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-zinc-100 text-zinc-950 hover:bg-white px-4.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>View Projects</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>

              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#272e40] bg-[#11141e] hover:bg-[#171b28] hover:border-zinc-500 px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>Resume (PDF)</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#272e40] bg-[#11141e] hover:bg-[#171b28] hover:border-zinc-500 px-3.5 py-2.5 text-xs font-mono text-zinc-300 transition-colors cursor-pointer whitespace-nowrap"
                title="Copy email to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-zinc-400" />
                    <span>{profile.email}</span>
                  </>
                )}
              </button>
            </div>

            {/* Direct Social Links */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40 transition-colors"
                title="GitHub Profile"
              >
                <GithubIcon className="h-4 w-4 text-zinc-400" />
                <span>GitHub</span>
              </a>

              <span className="text-zinc-600" aria-hidden="true">
                ·
              </span>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:text-sky-300 hover:bg-zinc-800/40 transition-colors"
                title="LinkedIn Profile"
              >
                <LinkedinIcon className="h-4 w-4 text-zinc-400" />
                <span>LinkedIn</span>
              </a>

              <span className="text-zinc-600" aria-hidden="true">
                ·
              </span>

              <a
                href={leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:text-amber-300 hover:bg-zinc-800/40 transition-colors"
                title={leetcodeSolved !== null ? `LeetCode (${leetcodeSolved} Solved)` : 'LeetCode Profile (Saran-R)'}
              >
                <LeetCodeIcon className="h-4 w-4 text-amber-400" />
                <span>{leetcodeSolved !== null ? `LeetCode (${leetcodeSolved})` : 'LeetCode'}</span>
              </a>
            </div>
        </div>
      </div>
    </section>
  );
}