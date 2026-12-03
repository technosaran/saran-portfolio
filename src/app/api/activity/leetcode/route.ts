import { NextRequest, NextResponse } from 'next/server';
import { fetchLeetCodeData, LEETCODE_USERNAME } from '@/services/leetcode.service';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(req?: NextRequest) {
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
    const data = await fetchLeetCodeData(LEETCODE_USERNAME);
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    });
  } catch (err) {
    console.error('[LEETCODE ACTIVITY API ERROR]', err);
    return NextResponse.json({ error: 'Failed to fetch LeetCode data' }, { status: 500 });
  }
}
