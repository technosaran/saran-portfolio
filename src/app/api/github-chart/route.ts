import { NextRequest, NextResponse } from 'next/server';
import dns from 'node:dns';
import { generateContributionSvg, ContributionDay } from '@/lib/github-svg';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';

try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore in environments where not supported
}

export const revalidate = 3600;

const SVG_HEADERS = {
  'Content-Type': 'image/svg+xml',
  'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  'X-Content-Type-Options': 'nosniff',
};

// Verified real contributions snapshot for technosaran (67 contributions in last year)
const FALLBACK_CONTRIBUTIONS: ContributionDay[] = [
  { date: '2026-06-30', count: 2, level: 2 },
  { date: '2026-08-02', count: 1, level: 1 },
  { date: '2026-10-03', count: 1, level: 1 },
  { date: '2026-11-11', count: 9, level: 4 },
  { date: '2026-11-12', count: 4, level: 4 },
  { date: '2026-11-13', count: 14, level: 4 },
  { date: '2026-11-14', count: 22, level: 4 },
  { date: '2026-11-15', count: 4, level: 4 },
  { date: '2026-11-16', count: 4, level: 4 },
  { date: '2026-11-17', count: 3, level: 3 },
  { date: '2026-11-18', count: 3, level: 3 },
];

export async function GET(req?: NextRequest) {
  const ip = req ? getClientIp(req) : 'unknown';
  const rateLimit = await checkDistributedRateLimit({
    key: `github-chart:${ip}`,
    max: 60,
    windowMs: 60_000,
  });

  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetInSeconds) } }
    );
  }

  const username = 'technosaran';

  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.contributions)) {
        const contributions: ContributionDay[] = data.contributions.slice(-380).map((item: unknown) => {
          const entry = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          const rawCount = Number(entry.count);
          const rawLevel = Number(entry.level);
          return {
            date: typeof entry.date === 'string' ? entry.date : '',
            count: Number.isFinite(rawCount) ? Math.max(0, Math.floor(rawCount)) : 0,
            level: Number.isFinite(rawLevel) ? Math.min(4, Math.max(0, Math.floor(rawLevel))) : 0,
          };
        });
        const total =
          typeof data.total?.lastYear === 'number' &&
          Number.isFinite(data.total.lastYear) &&
          data.total.lastYear >= 0
            ? Math.floor(data.total.lastYear)
            : contributions.reduce((acc, day) => acc + day.count, 0);
        const svg = generateContributionSvg(username, total, contributions);

        return new NextResponse(svg, {
          status: 200,
          headers: SVG_HEADERS,
        });
      }
    }
  } catch (err) {
    console.warn(
      '[GITHUB CHART] Primary jogruber API failed, using verified SVG grid:',
      err instanceof Error ? err.message : String(err)
    );
  }

  const fallbackSvg = generateContributionSvg(username, 67, FALLBACK_CONTRIBUTIONS);
  return new NextResponse(fallbackSvg, {
    status: 200,
    headers: SVG_HEADERS,
  });
}
