import { NextRequest, NextResponse } from 'next/server';
import { fetchGitHubData } from '@/services/github.service';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';

export const revalidate = 3600;

export async function GET(req?: NextRequest) {
  const ip = req ? getClientIp(req) : 'unknown';
  const rateLimit = await checkDistributedRateLimit({
    key: `activity-github:${ip}`,
    max: 60,
    windowMs: 60_000,
  });

  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetInSeconds) } }
    );
  }

  try {
    const data = await fetchGitHubData('technosaran');
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (err) {
    console.error('[GITHUB ACTIVITY API ERROR]', err);
    return NextResponse.json({ error: 'Failed to fetch GitHub data' }, { status: 500 });
  }
}
