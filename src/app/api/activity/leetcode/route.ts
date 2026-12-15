import { NextRequest, NextResponse } from 'next/server';
import { fetchLeetCodeData, LEETCODE_USERNAME } from '@/services/leetcode.service';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const LIVE_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
};

const FALLBACK_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
};

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store',
};

export async function GET(req?: NextRequest) {
  const isLiveRequest = req?.nextUrl?.searchParams?.get('live') === '1';
  const ip = req ? getClientIp(req) : 'unknown';
  const rateLimit = await checkDistributedRateLimit({
    key: `activity-leetcode:${ip}`,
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
    const data = await fetchLeetCodeData(
      LEETCODE_USERNAME,
      isLiveRequest ? undefined : { revalidate: 300 }
    );
    const headers = isLiveRequest
      ? NO_STORE_HEADERS
      : data.source === 'fallback'
        ? FALLBACK_CACHE_HEADERS
        : LIVE_CACHE_HEADERS;
    return NextResponse.json(data, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error('[LEETCODE ACTIVITY API ERROR]', err);
    return NextResponse.json({ error: 'Failed to fetch LeetCode data' }, { status: 500 });
  }
}
