'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { GithubIcon, LeetCodeIcon } from './SocialIcons';
import type { GitHubActivityData, GitHubRepoItem } from '@/services/github.service';
import type { LeetCodeActivityData } from '@/services/leetcode.service';
import {
  FALLBACK_GITHUB_SUMMARY,
  FALLBACK_LEETCODE_SUMMARY,
} from '@/lib/activity-fallback';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import ActivityHeatmap from './ActivityHeatmap';

interface ActivityShowcaseProps {
  initialGithubData?: GitHubActivityData;
  initialLeetcodeData?: LeetCodeActivityData;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatSubmissionDate(timestamp?: string): string {
  if (!timestamp || !/^\d+$/.test(timestamp)) return '';
  const ms = Number.parseInt(timestamp, 10) * 1000;
  if (!Number.isFinite(ms) || ms <= 0) return '';
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return '';
  return `${SHORT_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function getLangColor(langName?: string): string {
  if (!langName) return '#22d3ee';
  const key = langName.toLowerCase().trim();
  if (key.includes('typescript')) return '#38bdf8';
  if (key.includes('python')) return '#34d399';
  if (key.includes('sql') || key.includes('plpgsql')) return '#fb7185';
  if (key.includes('javascript')) return '#fbbf24';
  if (key.includes('java')) return '#f97316';
  if (key.includes('css')) return '#2dd4bf';
  if (key.includes('html')) return '#fb923c';
  return '#22d3ee';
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
  const [githubTab, setGithubTab] = useState<'repos' | 'commits'>('repos');
  const [leetcodeTab, setLeetcodeTab] = useState<'topics' | 'recent'>('topics');
  const [leetcodeRefreshing, setLeetcodeRefreshing] = useState(false);
  const lastLeetcodeSyncRef = useRef<number>(0);
  const isLeetcodeFetchingRef = useRef<boolean>(false);
  const leetcodeReqSeqRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshLeetcode = useCallback(async (showSpinner = false) => {
    // Allow explicit user sync (showSpinner=true) to supersede background cached refreshes
    if (!showSpinner && isLeetcodeFetchingRef.current) return;
    const reqSeq = ++leetcodeReqSeqRef.current;
    isLeetcodeFetchingRef.current = true;
    if (showSpinner && mountedRef.current) {
      setLeetcodeRefreshing(true);
    }
    try {
      const url = showSpinner
        ? `/api/activity/leetcode?live=1&t=${Date.now()}`
        : `/api/activity/leetcode?t=${Date.now()}`;
      const res = await fetch(url, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (res.ok && mountedRef.current && reqSeq === leetcodeReqSeqRef.current) {
        const fresh = (await res.json()) as LeetCodeActivityData;
        if (fresh && typeof fresh.username === 'string') {
          setLeetcodeData(fresh);
          lastLeetcodeSyncRef.current = Date.now();
        }
      }
    } catch {
      // Keep current snapshot on transient error
    } finally {
      if (reqSeq === leetcodeReqSeqRef.current) {
        isLeetcodeFetchingRef.current = false;
        if (showSpinner && mountedRef.current) {
          setLeetcodeRefreshing(false);
        }
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const needsGithubRefresh =
      !initialGithubData ||
      initialGithubData.source === 'fallback' ||
      !initialGithubData.calendar?.length;
    if (needsGithubRefresh) {
      fetch('/api/activity/github')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d) setGithubData(d);
        })
        .catch(() => {});
    }

    const needsLeetcodeRefresh =
      !initialLeetcodeData || initialLeetcodeData.source === 'fallback';

    if (!needsLeetcodeRefresh && lastLeetcodeSyncRef.current === 0) {
      lastLeetcodeSyncRef.current = Date.now();
    }

    const timer = needsLeetcodeRefresh
      ? setTimeout(() => {
          void refreshLeetcode(false);
        }, 0)
      : null;

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastLeetcodeSyncRef.current >= 30_000
      ) {
        void refreshLeetcode(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [initialGithubData, initialLeetcodeData, refreshLeetcode]);

  const githubUrl =
    sanitizeExternalUrl(`https://github.com/${encodeURIComponent(githubData.username)}`) ||
    'https://github.com/technosaran';
  const leetcodeUrl =
    sanitizeExternalUrl(`https://leetcode.com/u/${encodeURIComponent(leetcodeData.username)}/`) ||
    'https://leetcode.com/u/techno_saran/';

  const topLangs = (githubData.languages || []).slice(0, 4);
  const totalLangShare = Math.max(
    1,
    topLangs.reduce((sum, lang) => sum + Math.max(1, lang.share), 0)
  );

  const totalSolvedSafe = Math.max(
    1,
    leetcodeData.easySolved + leetcodeData.mediumSolved + leetcodeData.hardSolved
  );
  const easyPct = (leetcodeData.easySolved / totalSolvedSafe) * 100;
  const mediumPct = (leetcodeData.mediumSolved / totalSolvedSafe) * 100;
  const hardPct = (leetcodeData.hardSolved / totalSolvedSafe) * 100;

  const hasCommits = Boolean(githubData.commits && githubData.commits.length > 0);
  const hasRecentSubs = Boolean(
    leetcodeData.recentSubmissions && leetcodeData.recentSubmissions.length > 0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
      {/* Left: GitHub Card */}
      <article className="relative overflow-hidden min-w-0 h-full flex flex-col rounded-2xl border border-[#20273d] bg-[#0c0f19] card-bevel p-5 sm:p-6 gap-4">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 shrink-0">
              <GithubIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white leading-tight">GitHub</h3>
              <p className="text-[11px] font-mono text-zinc-400 truncate">
                @{githubData.username || 'technosaran'}
              </p>
            </div>
          </div>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#242c44] bg-[#090c14] hover:border-cyan-400/50 hover:text-cyan-200 px-3 py-1.5 text-xs text-zinc-300 transition-colors shrink-0"
          >
            <span>Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Clean Segmented Stat Strip */}
        <dl className="grid grid-cols-3 divide-x divide-[#1b2236] rounded-xl border border-[#1c2337] bg-[#090c14]">
          <div className="px-3 py-2.5">
            <dt className="text-[11px] font-mono text-zinc-400">Contributions</dt>
            <dd className="mt-0.5 text-base font-mono font-bold text-white tabular-nums">
              {githubData.totalContributions}
            </dd>
          </div>
          <div className="px-3 py-2.5">
            <dt className="text-[11px] font-mono text-zinc-400">Repositories</dt>
            <dd className="mt-0.5 text-base font-mono font-bold text-white tabular-nums">
              {githubData.publicRepos}
            </dd>
          </div>
          <div className="px-3 py-2.5 min-w-0">
            <dt className="text-[11px] font-mono text-zinc-400">Top Language</dt>
            <dd className="mt-0.5 text-sm sm:text-base font-mono font-bold text-cyan-300 truncate">
              {topLangs[0]?.name || 'TypeScript'}
            </dd>
          </div>
        </dl>

        {/* Language Composition Bar */}
        {topLangs.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#151a28] gap-[2px]">
              {topLangs.map((lang) => (
                <div
                  key={lang.name}
                  style={{
                    width: `${(Math.max(1, lang.share) / totalLangShare) * 100}%`,
                    backgroundColor: getLangColor(lang.name),
                  }}
                  title={`${lang.name}: ${lang.share}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-zinc-300">
              {topLangs.map((lang) => (
                <span key={lang.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: getLangColor(lang.name) }}
                    aria-hidden="true"
                  />
                  <span>{lang.name}</span>
                  <span className="text-zinc-400 tabular-nums">{lang.share}%</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 6M Scrollable Heatmap */}
        <ActivityHeatmap
          title="Contributions"
          unitSingular="contribution"
          unitPlural="contributions"
          days={githubData.calendar || FALLBACK_GITHUB_SUMMARY.calendar || []}
          theme="cyan"
          defaultBadge={`${githubData.totalContributions} total`}
        />

        {/* Repositories / Recent Commits */}
        <div className="space-y-2.5 flex-1 flex flex-col">
          <div className="flex items-center justify-between">
            <div
              role="tablist"
              aria-label="GitHub activity views"
              className="inline-flex items-center gap-1 text-xs font-mono"
            >
              <button
                type="button"
                role="tab"
                aria-selected={githubTab === 'repos'}
                onClick={() => setGithubTab('repos')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  githubTab === 'repos'
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/35'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                Repositories
              </button>
              {hasCommits && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={githubTab === 'commits'}
                  onClick={() => setGithubTab('commits')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    githubTab === 'commits'
                      ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/35'
                      : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  Recent Commits
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#1c2337] bg-[#090c14] divide-y divide-[#161c2d] overflow-hidden flex-1 flex flex-col">
            {githubTab === 'repos' || !hasCommits
              ? (githubData.repos || []).slice(0, 3).map((repo: GitHubRepoItem) => (
                  <a
                    key={repo.name}
                    href={sanitizeExternalUrl(repo.url) || githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex-1 flex flex-col justify-center px-4 py-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors truncate">
                        {repo.name}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-300 shrink-0">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: getLangColor(repo.lang) }}
                          aria-hidden="true"
                        />
                        {repo.lang}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                      {repo.desc}
                    </p>
                  </a>
                ))
              : githubData.commits.slice(0, 3).map((commit, idx) => (
                  <div
                    key={`${commit.hash}-${commit.date}-${idx}`}
                    className="flex-1 flex flex-col justify-center px-4 py-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-cyan-300">
                        {commit.hash}
                      </span>
                      <span className="text-zinc-400 truncate">{commit.scope}</span>
                    </div>
                    <p className="text-xs text-zinc-200 line-clamp-2 leading-relaxed">
                      {commit.message}
                    </p>
                  </div>
                ))}
          </div>
        </div>
      </article>

      {/* Right: LeetCode Card */}
      <article className="relative overflow-hidden min-w-0 h-full flex flex-col rounded-2xl border border-[#20273d] bg-[#0c0f19] card-bevel p-5 sm:p-6 gap-4">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 shrink-0">
              <LeetCodeIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white leading-tight">LeetCode</h3>
              <p className="text-[11px] font-mono text-zinc-400 truncate">
                @{leetcodeData.username}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void refreshLeetcode(true)}
              disabled={leetcodeRefreshing}
              title="Sync live LeetCode stats"
              aria-label="Sync live LeetCode stats"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#242c44] bg-[#090c14] hover:border-amber-400/50 hover:text-amber-200 text-zinc-400 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${leetcodeRefreshing ? 'animate-spin text-amber-300' : ''}`} />
            </button>
            <a
              href={leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#242c44] bg-[#090c14] hover:border-amber-400/50 hover:text-amber-200 px-3 py-1.5 text-xs text-zinc-300 transition-colors shrink-0"
            >
              <span>Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Clean Segmented Stat Strip */}
        <dl className="grid grid-cols-3 divide-x divide-[#1b2236] rounded-xl border border-[#1c2337] bg-[#090c14]">
          <div className="px-3 py-2.5">
            <dt className="text-[11px] font-mono text-zinc-400">Solved</dt>
            <dd className="mt-0.5 text-base font-mono font-bold text-white tabular-nums">
              {leetcodeData.totalSolved}
            </dd>
          </div>
          <div className="px-3 py-2.5">
            <dt className="text-[11px] font-mono text-zinc-400">Active Days</dt>
            <dd className="mt-0.5 text-base font-mono font-bold text-white tabular-nums">
              {leetcodeData.totalActiveDays}
            </dd>
          </div>
          <div className="px-3 py-2.5">
            <dt className="text-[11px] font-mono text-zinc-400">Acceptance</dt>
            <dd className="mt-0.5 text-base font-mono font-bold text-amber-300 tabular-nums">
              {leetcodeData.acceptanceRate > 0 ? `${leetcodeData.acceptanceRate}%` : '0%'}
            </dd>
          </div>
        </dl>

        {/* Easy / Medium / Hard Visual Breakdown */}
        <div className="space-y-1.5">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#151a28] gap-[2px]">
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
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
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

            {leetcodeData.languages && leetcodeData.languages.length > 0 && (
              <span className="text-zinc-400">
                {leetcodeData.languages
                  .slice(0, 2)
                  .map((l) => l.languageName)
                  .join(' · ')}
              </span>
            )}
          </div>
        </div>

        {/* 6M Scrollable Heatmap */}
        <ActivityHeatmap
          title="Submissions"
          unitSingular="submission"
          unitPlural="submissions"
          days={leetcodeData.calendar || FALLBACK_LEETCODE_SUMMARY.calendar || []}
          theme="amber"
          defaultBadge={
            leetcodeData.streak > 0
              ? `${leetcodeData.streak}d max streak`
              : `${leetcodeData.totalActiveDays} active days`
          }
        />

        {/* Top Topics / Recent Accepted */}
        <div className="space-y-2.5 flex-1 flex flex-col">
          <div className="flex items-center justify-between">
            <div
              role="tablist"
              aria-label="LeetCode activity views"
              className="inline-flex items-center gap-1 text-xs font-mono"
            >
              <button
                type="button"
                role="tab"
                aria-selected={leetcodeTab === 'topics'}
                onClick={() => setLeetcodeTab('topics')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  leetcodeTab === 'topics'
                    ? 'bg-amber-500/15 text-amber-200 border border-amber-500/35'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                Top Topics
              </button>
              {hasRecentSubs && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={leetcodeTab === 'recent'}
                  onClick={() => setLeetcodeTab('recent')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    leetcodeTab === 'recent'
                      ? 'bg-amber-500/15 text-amber-200 border border-amber-500/35'
                      : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  Recent Accepted
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#1c2337] bg-[#090c14] divide-y divide-[#161c2d] overflow-hidden flex-1 flex flex-col">
            {leetcodeTab === 'topics' || !hasRecentSubs
              ? (leetcodeData.topics && leetcodeData.topics.length > 0
                  ? leetcodeData.topics.slice(0, 3).map((topic) => (
                      <div key={topic.title} className="flex-1 flex flex-col justify-center px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-zinc-100 truncate">
                            {topic.title}
                          </span>
                          <span className="rounded border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-mono text-amber-300 shrink-0 tabular-nums">
                            {topic.count} solved
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {topic.desc}
                        </p>
                      </div>
                    ))
                  : (
                    <div className="px-4 py-5 text-xs font-mono text-zinc-400">
                      No solved topics recorded yet — live sync active.
                    </div>
                  ))
              : leetcodeData.recentSubmissions.slice(0, 3).map((sub, idx) => {
                  const dateLabel = formatSubmissionDate(sub.timestamp);
                  return (
                    <a
                      key={`${sub.titleSlug}-${sub.timestamp}-${idx}`}
                      href={`https://leetcode.com/problems/${encodeURIComponent(sub.titleSlug)}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex-1 flex flex-col justify-center px-4 py-3 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-zinc-100 group-hover:text-amber-200 transition-colors truncate">
                          {sub.title}
                        </span>
                        <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-mono text-emerald-300 shrink-0">
                          {sub.statusDisplay}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-zinc-400 mt-1">
                        Language: {sub.lang}
                        {dateLabel ? ` · ${dateLabel}` : ''}
                      </p>
                    </a>
                  );
                })}
          </div>
        </div>
      </article>
    </div>
  );
}
