'use client';

import { useState, useEffect } from 'react';
import { ArrowUpRight, Flame, GitCommitHorizontal, FolderGit2 } from 'lucide-react';
import { GithubIcon, LeetCodeIcon } from './SocialIcons';
import { GitHubActivityData, GitHubRepoItem } from '@/services/github.service';
import { LeetCodeActivityData } from '@/services/leetcode.service';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';

interface ActivityShowcaseProps {
  initialGithubData?: GitHubActivityData;
  initialLeetcodeData?: LeetCodeActivityData;
}

const FALLBACK_GITHUB_SUMMARY: GitHubActivityData = {
  username: 'technosaran',
  name: 'SARAN',
  avatarUrl: 'https://avatars.githubusercontent.com/u/130437013?v=4',
  publicRepos: 3,
  followers: 0,
  following: 0,
  totalContributions: 0,
  languages: [],
  commits: [],
  repos: [],
  source: 'fallback',
  fetchedAt: '2026-11-18T00:00:00.000Z',
};

const FALLBACK_LEETCODE_SUMMARY: LeetCodeActivityData = {
  username: 'Saran-R',
  ranking: 0,
  totalSolved: 0,
  totalQuestions: 0,
  easySolved: 0,
  totalEasy: 0,
  mediumSolved: 0,
  totalMedium: 0,
  hardSolved: 0,
  totalHard: 0,
  totalSubmissions: 0,
  acceptedSubmissions: 0,
  acceptanceRate: 0,
  streak: 0,
  totalActiveDays: 0,
  languages: [],
  topics: [],
  recentSubmissions: [],
  solutions: [],
  source: 'fallback',
  fetchedAt: '2026-11-18T00:00:00.000Z',
};

const LANG_COLORS: Record<string, string> = {
  typescript: '#3178c6',
  javascript: '#f7df1e',
  python: '#3776ab',
  java: '#f89820',
  css: '#38bdf8',
  html: '#f97316',
  sql: '#34d399',
};

function getLangColor(langName?: string): string {
  if (!langName) return '#22d3ee';
  const key = langName.toLowerCase().trim();
  return LANG_COLORS[key] || '#818cf8';
}

export default function ActivityShowcase({
  initialGithubData,
  initialLeetcodeData,
}: ActivityShowcaseProps) {
  const [githubData, setGithubData] = useState<GitHubActivityData>(
    initialGithubData || FALLBACK_GITHUB_SUMMARY
  );
  const [leetcodeData, setLeetcodeData] = useState<LeetCodeActivityData>(
    initialLeetcodeData || FALLBACK_LEETCODE_SUMMARY
  );

  useEffect(() => {
    fetch('/api/activity/github')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setGithubData(d);
      })
      .catch(() => {});

    fetch('/api/activity/leetcode')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setLeetcodeData(d);
      })
      .catch(() => {});
  }, []);

  const githubUrl =
    sanitizeExternalUrl(`https://github.com/${encodeURIComponent(githubData.username)}`) ||
    'https://github.com/technosaran';
  const leetcodeUrl =
    sanitizeExternalUrl(`https://leetcode.com/u/${encodeURIComponent(leetcodeData.username)}/`) ||
    'https://leetcode.com/u/Saran-R/';

  const totalSolvedSafe = Math.max(
    1,
    leetcodeData.easySolved + leetcodeData.mediumSolved + leetcodeData.hardSolved
  );
  const easyPct = (leetcodeData.easySolved / totalSolvedSafe) * 100;
  const mediumPct = (leetcodeData.mediumSolved / totalSolvedSafe) * 100;
  const hardPct = (leetcodeData.hardSolved / totalSolvedSafe) * 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      {/* Left: GitHub Card */}
      <div className="relative overflow-hidden min-w-0 rounded-2xl border border-[#20273d] bg-[#0d101a] card-bevel p-5 sm:p-6 space-y-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 shrink-0">
              <GithubIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white leading-tight">GitHub</h3>
              <span className="text-xs font-mono text-cyan-300/90 truncate block">
                @{githubData.username}
              </span>
            </div>
          </div>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-[#242c44] bg-[#0a0c14] hover:border-cyan-400/50 hover:text-cyan-200 px-3 py-1.5 text-xs text-zinc-300 transition-colors shrink-0"
          >
            <span>Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Stat Pills */}
        <div className="flex flex-wrap gap-2.5 text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/20 bg-cyan-500/8 px-3 py-1.5">
            <GitCommitHorizontal className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-mono font-bold text-white tabular-nums">
              {githubData.totalContributions}
            </span>
            <span className="text-zinc-400">contributions</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/8 px-3 py-1.5">
            <FolderGit2 className="h-3.5 w-3.5 text-indigo-400" />
            <span className="font-mono font-bold text-white tabular-nums">
              {githubData.publicRepos}
            </span>
            <span className="text-zinc-400">repositories</span>
          </div>
        </div>

        {/* Multi-color Language Composition Bar */}
        {githubData.languages.length > 0 && (
          <div className="space-y-2">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#151a28]">
              {githubData.languages.slice(0, 4).map((lang) => (
                <div
                  key={lang.name}
                  style={{
                    width: `${Math.max(4, lang.share)}%`,
                    backgroundColor: getLangColor(lang.name),
                  }}
                  title={`${lang.name}: ${lang.share}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-zinc-300">
              {githubData.languages.slice(0, 4).map((lang) => (
                <span key={lang.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: getLangColor(lang.name) }}
                    aria-hidden="true"
                  />
                  <span>{lang.name}</span>
                  <span className="text-zinc-500">{lang.share}%</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-[#1d2336] bg-[#080a11] p-3.5 sm:p-4 overflow-hidden">
          <div className="overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/api/github-chart"
              alt={`Contribution Heatmap for ${githubData.username}`}
              width={749}
              height={137}
              decoding="async"
              className="w-full min-w-[400px] sm:min-w-0 h-auto select-none"
              loading="lazy"
            />
          </div>
        </div>

        {githubData.repos && githubData.repos.length > 0 && (
          <div className="grid grid-cols-1 gap-3 pt-1">
            {githubData.repos.slice(0, 3).map((repo: GitHubRepoItem) => (
              <a
                key={repo.name}
                href={sanitizeExternalUrl(repo.url) || githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-xl border border-[#1d2438] bg-[#0a0c15] hover:border-cyan-400/40 p-3.5 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors truncate">
                    {repo.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 shrink-0">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: getLangColor(repo.lang) }}
                      aria-hidden="true"
                    />
                    {repo.lang}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {repo.desc}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Right: LeetCode Card */}
      <div className="relative overflow-hidden min-w-0 rounded-2xl border border-[#20273d] bg-[#0d101a] card-bevel p-5 sm:p-6 space-y-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300 shrink-0">
              <LeetCodeIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white leading-tight">LeetCode</h3>
              <span className="text-xs font-mono text-amber-300/90 truncate block">
                u/{leetcodeData.username}
              </span>
            </div>
          </div>

          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-[#242c44] bg-[#0a0c14] hover:border-amber-400/50 hover:text-amber-200 px-3 py-1.5 text-xs text-zinc-300 transition-colors shrink-0"
          >
            <span>Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Stat Pills */}
        <div className="flex flex-wrap gap-2.5 text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/8 px-3 py-1.5">
            <span className="font-mono font-bold text-white tabular-nums">
              {leetcodeData.totalSolved}
            </span>
            <span className="text-zinc-400">problems solved</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/20 bg-orange-500/8 px-3 py-1.5">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            <span className="font-mono font-bold text-white tabular-nums">
              {leetcodeData.totalActiveDays}
            </span>
            <span className="text-zinc-400">active days</span>
          </div>

          {leetcodeData.languages && leetcodeData.languages.length > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#242c44] bg-[#0a0c14] px-3 py-1.5 font-mono text-zinc-300">
              {leetcodeData.languages
                .slice(0, 2)
                .map((l) => l.languageName)
                .join(' · ')}
            </div>
          )}
        </div>

        {/* Easy / Medium / Hard Visual Breakdown */}
        <div className="space-y-2">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#151a28]">
            {easyPct > 0 && (
              <div style={{ width: `${easyPct}%` }} className="bg-emerald-400" title="Easy" />
            )}
            {mediumPct > 0 && (
              <div style={{ width: `${mediumPct}%` }} className="bg-amber-400" title="Medium" />
            )}
            {hardPct > 0 && (
              <div style={{ width: `${hardPct}%` }} className="bg-rose-400" title="Hard" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              Easy {leetcodeData.easySolved}
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
              Medium {leetcodeData.mediumSolved}
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-300">
              <span className="h-2 w-2 rounded-full bg-rose-400" aria-hidden="true" />
              Hard {leetcodeData.hardSolved}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#1d2336] bg-[#080a11] p-3.5 sm:p-4 overflow-hidden">
          <div className="overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/api/leetcode-chart"
              alt={`LeetCode Submission Heatmap for ${leetcodeData.username}`}
              width={678}
              height={126}
              decoding="async"
              className="w-full min-w-[400px] sm:min-w-0 h-auto select-none"
              loading="lazy"
            />
          </div>
        </div>

        {leetcodeData.topics && leetcodeData.topics.length > 0 && (
          <div className="grid grid-cols-1 gap-3 pt-1">
            {leetcodeData.topics.slice(0, 3).map((topic) => (
              <div
                key={topic.title}
                className="rounded-xl border border-[#1d2438] bg-[#0a0c15] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-100 truncate">
                    {topic.title}
                  </span>
                  <span className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-mono text-amber-300 shrink-0 tabular-nums">
                    {topic.count} solved
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {topic.desc}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
