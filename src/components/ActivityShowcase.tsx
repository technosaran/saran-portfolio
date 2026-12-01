'use client';

import { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start border-t border-[#1e222d] pt-7">
      {/* Left: GitHub */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h3 className="text-base font-semibold text-zinc-100">GitHub</h3>
            <span className="text-xs font-mono text-zinc-400 truncate">@{githubData.username}</span>
          </div>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 underline decoration-zinc-700 underline-offset-4 shrink-0"
          >
            <span>Profile</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
          <div>
            <span className="font-mono font-semibold text-zinc-100 tabular-nums">
              {githubData.totalContributions}
            </span>{' '}
            <span className="text-zinc-400 text-xs">contributions</span>
          </div>
          <div>
            <span className="font-mono font-semibold text-zinc-100 tabular-nums">
              {githubData.publicRepos}
            </span>{' '}
            <span className="text-zinc-400 text-xs">repositories</span>
          </div>
          {githubData.languages.length > 0 && (
            <div className="text-xs text-zinc-400">
              Top:{' '}
              <span className="text-zinc-200 font-mono">
                {githubData.languages
                  .slice(0, 2)
                  .map((l) => `${l.name} (${l.share}%)`)
                  .join(', ')}
              </span>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[#1e222d] bg-[#0f1117] p-3 overflow-hidden">
          <div className="overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/api/github-chart"
              alt={`Contribution Heatmap for ${githubData.username}`}
              className="w-full min-w-[400px] sm:min-w-0 h-auto select-none"
              loading="lazy"
            />
          </div>
          <div className="mt-2 pt-2 border-t border-[#1a1e28] flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>
              {githubData.source === 'live'
                ? 'Live via GitHub API'
                : 'Cached snapshot (2026-11-18)'}
            </span>
            <span>@{githubData.username}</span>
          </div>
        </div>

        {githubData.repos && githubData.repos.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            {githubData.repos.slice(0, 3).map((repo: GitHubRepoItem) => (
              <a
                key={repo.name}
                href={sanitizeExternalUrl(repo.url) || githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-[#1e222d] bg-[#0f1117] hover:border-[#2e3446] p-3 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-zinc-100 truncate">
                    {repo.name}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                    {repo.lang}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-1 leading-relaxed">
                  {repo.desc}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Right: LeetCode */}
      <div className="min-w-0 space-y-4 border-t border-[#1e222d] pt-7 lg:border-t-0 lg:pt-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h3 className="text-base font-semibold text-zinc-100">LeetCode</h3>
            <span className="text-xs font-mono text-zinc-400 truncate">u/{leetcodeData.username}</span>
          </div>

          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 underline decoration-zinc-700 underline-offset-4 shrink-0"
          >
            <span>Profile</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
          <div>
            <span className="font-mono font-semibold text-zinc-100 tabular-nums">
              {leetcodeData.totalSolved}
            </span>{' '}
            <span className="text-zinc-400 text-xs">
              solved ({leetcodeData.easySolved}E · {leetcodeData.mediumSolved}M
              {leetcodeData.hardSolved > 0 ? ` · ${leetcodeData.hardSolved}H` : ''})
            </span>
          </div>
          <div>
            <span className="font-mono font-semibold text-zinc-100 tabular-nums">
              {leetcodeData.totalActiveDays}
            </span>{' '}
            <span className="text-zinc-400 text-xs">active days</span>
          </div>
          {leetcodeData.languages && leetcodeData.languages.length > 0 && (
            <div className="text-xs text-zinc-400">
              Practice:{' '}
              <span className="text-zinc-200 font-mono">
                {leetcodeData.languages
                  .slice(0, 2)
                  .map((l) => l.languageName)
                  .join(', ')}
              </span>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[#1e222d] bg-[#0f1117] p-3 overflow-hidden">
          <div className="overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/api/leetcode-chart"
              alt={`LeetCode Submission Heatmap for ${leetcodeData.username}`}
              className="w-full min-w-[400px] sm:min-w-0 h-auto select-none"
              loading="lazy"
            />
          </div>
          <div className="mt-2 pt-2 border-t border-[#1a1e28] flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>
              {leetcodeData.source === 'live'
                ? 'Live via LeetCode GraphQL'
                : 'Cached snapshot (2026-11-18)'}
            </span>
            <span>u/{leetcodeData.username}</span>
          </div>
        </div>

        {leetcodeData.topics && leetcodeData.topics.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            {leetcodeData.topics.slice(0, 3).map((topic) => (
              <div
                key={topic.title}
                className="rounded-lg border border-[#1e222d] bg-[#0f1117] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-100 truncate">
                    {topic.title}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400 shrink-0 tabular-nums">
                    {topic.count} solved
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-1 leading-relaxed">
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
