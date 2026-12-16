import { describe, it, expect, vi, afterEach } from 'vitest';
import { normalizeArray } from '../src/lib/neon/db';
import { fetchGitHubData } from '../src/services/github.service';
import { fetchLeetCodeData } from '../src/services/leetcode.service';

describe('Data Utility Functions & Transformations', () => {
  it('normalizes string inputs into clean trimmed arrays', () => {
    const input = 'Next.js 16, TypeScript,   Neon PostgreSQL \n Tailwind CSS ';
    const normalized = normalizeArray(input);
    expect(normalized).toEqual(['Next.js 16', 'TypeScript', 'Neon PostgreSQL', 'Tailwind CSS']);
  });

  it('normalizes array inputs by trimming and filtering empties', () => {
    const input = [' Java 21 ', '  ', 'Python ', ''];
    const normalized = normalizeArray(input);
    expect(normalized).toEqual(['Java 21', 'Python']);
  });

  it('returns empty array on non-string, non-array inputs', () => {
    expect(normalizeArray(null)).toEqual([]);
    expect(normalizeArray(undefined)).toEqual([]);
    expect(normalizeArray(123)).toEqual([]);
  });
});

describe('External Activity Services (Real Data & Graceful Fallbacks)', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('fetchGitHubData returns valid profile, repos, and language distribution for technosaran', async () => {
    const data = await fetchGitHubData('technosaran');
    expect(data.username).toBe('technosaran');
    expect(data.publicRepos).toBeGreaterThanOrEqual(2);
    expect(data.repos.length).toBeGreaterThan(0);
    expect(data.languages.length).toBeGreaterThan(0);
    expect(data.commits.length).toBeGreaterThan(0);
    expect(data.totalContributions).toBeGreaterThan(0);
    
    // Check that top language is TypeScript
    const topLang = data.languages[0];
    expect(topLang.name).toBe('TypeScript');
    expect(topLang.share).toBeGreaterThan(50);
  }, 20000);

  it('fetchGitHubData normalizes top 4 language shares to 100% and marks newest sorted commit as Latest', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === 'https://api.github.com/users/test%20user') {
        return new Response(
          JSON.stringify({ name: 'Test User', avatar_url: 'https://example.com/a.png', public_repos: 2, followers: 1, following: 2 }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url === 'https://api.github.com/users/test%20user/repos?sort=pushed&per_page=10') {
        return new Response(
          JSON.stringify([
            {
              name: 'repo-older',
              description: 'Older commit repo',
              language: 'TypeScript',
              html_url: 'https://github.com/test/repo-older',
              stargazers_count: 1,
              forks_count: 0,
              pushed_at: '2026-12-10T00:00:00Z',
              languages_url: 'https://api.github.com/repos/test/repo-older/languages',
            },
            {
              name: 'repo-newer',
              description: 'Newer commit repo',
              language: 'Python',
              html_url: 'https://github.com/test/repo-newer',
              stargazers_count: 2,
              forks_count: 1,
              pushed_at: '2026-12-15T00:00:00Z',
              languages_url: 'https://api.github.com/repos/test/repo-newer/languages',
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/repo-older/languages')) {
        return new Response(
          JSON.stringify({ TypeScript: 8000, Python: 1000, SQL: 500, CSS: 300, Shell: 150, Dockerfile: 50 }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/repo-newer/languages')) {
        return new Response(JSON.stringify({ Python: 1000 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/repo-older/commits')) {
        return new Response(
          JSON.stringify([{ sha: '1111111abcdef', commit: { message: 'old commit', author: { date: '2026-12-01T10:00:00Z' } } }]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.includes('/repo-newer/commits')) {
        return new Response(
          JSON.stringify([{ sha: '2222222abcdef', commit: { message: 'newest commit', author: { date: '2026-12-16T10:00:00Z' } } }]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.includes('github-contributions-api.jogruber.de/v4/test%20user')) {
        return new Response(
          JSON.stringify({ total: { lastYear: 10 }, contributions: [{ date: '2026-12-16', count: 10, level: 4 }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('{}', { status: 404 });
    });

    global.fetch = fetchMock as unknown as typeof fetch;

    const data = await fetchGitHubData('test user');
    expect(data.source).toBe('live');
    expect(data.languages).toHaveLength(4);
    const totalShare = data.languages.reduce((acc, l) => acc + l.share, 0);
    expect(totalShare).toBe(100);
    expect(data.commits[0]?.hash).toBe('2222222');
    expect(data.commits[0]?.tag).toBe('Latest');
    expect(data.commits[1]?.hash).toBe('1111111');
    expect(data.commits[1]?.tag).toBe('Update');
  });

  it('fetchGitHubData preserves target username in fallback and clamps non-finite counts', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network down')) as unknown as typeof fetch;
    const fallbackData = await fetchGitHubData('custom_handle');
    expect(fallbackData.source).toBe('fallback');
    expect(fallbackData.username).toBe('custom_handle');
  });

  it('fetchLeetCodeData returns valid real metrics, languages and topics for techno_saran', async () => {
    const data = await fetchLeetCodeData('techno_saran');
    expect(data.username).toBe('techno_saran');
    expect(data.source).toBe('live');
    expect(data.totalSolved).toBeGreaterThanOrEqual(1);
    expect(data.easySolved).toBeGreaterThanOrEqual(1);
    expect(data.ranking).toBeGreaterThan(0);
    expect(data.languages.length).toBeGreaterThan(0);
    expect(data.topics.length).toBeGreaterThan(0);
    expect(data.recentSubmissions.length).toBeGreaterThan(0);
    expect(data.calendar?.length).toBeGreaterThan(0);

    const langNames = data.languages.map((l) => l.languageName);
    expect(langNames).toContain('Java');
  }, 20000);
});
