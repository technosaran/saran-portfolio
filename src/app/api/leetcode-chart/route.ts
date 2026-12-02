import { NextRequest, NextResponse } from 'next/server';
import dns from 'node:dns';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { escapeXml, getClientIp } from '@/lib/security/sanitize';

try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore
}

export const revalidate = 3600;

const LOCKED_LEETCODE_USERNAME = 'Saran-R';

const SVG_CSP = "default-src 'none'; style-src 'unsafe-inline'; sandbox";

const FALLBACK_SUBMISSIONS: Record<string, number> = {
  '1788048000': 29,
  '1788134400': 2,
  '1788220800': 12,
  '1788307200': 11,
  '1788393600': 2,
  '1788480000': 4,
  '1788566400': 7,
  '1788652800': 8,
  '1788739200': 2,
  '1788912000': 3,
  '1792627200': 13,
  '1793664000': 17,
  '1794268800': 25,
  '1794787200': 1,
};

function generateCalendarSvg(submissionMap: Record<string, number>): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Map submissions by YYYY-MM-DD with strict validation
  const dateSubmissions = new Map<string, number>();
  let totalSubmissions = 0;
  for (const [ts, count] of Object.entries(submissionMap)) {
    if (!/^\d+$/.test(ts)) continue;
    const tsSec = Number.parseInt(ts, 10);
    if (!Number.isFinite(tsSec) || tsSec <= 0) continue;

    const d = new Date(tsSec * 1000);
    if (Number.isNaN(d.getTime())) continue;

    const key = d.toISOString().slice(0, 10);
    const numericCount = Number(count);
    const safeCount = Number.isFinite(numericCount) && numericCount > 0 ? Math.floor(numericCount) : 0;

    dateSubmissions.set(key, (dateSubmissions.get(key) || 0) + safeCount);
    totalSubmissions += safeCount;
  }

  // 53 weeks ending on the current week's Saturday
  const now = new Date();
  const end = new Date(now);
  end.setDate(now.getDate() + (6 - now.getDay()));
  end.setHours(23, 59, 59, 999);

  const start = new Date(end);
  start.setDate(end.getDate() - (53 * 7 - 1));
  start.setHours(0, 0, 0, 0);

  const rects: string[] = [];
  const monthLabels: string[] = [];
  let lastMonth = -1;
  let lastLabelWeek = -10;

  const current = new Date(start);

  for (let w = 0; w < 53; w++) {
    const x = 27 + w * 12;

    for (let d = 0; d < 7; d++) {
      const y = 20 + d * 12;
      const dateStr = current.toISOString().slice(0, 10);
      const count = dateSubmissions.get(dateStr) || 0;

      const m = current.getMonth();
      if (m !== lastMonth && w - lastLabelWeek >= 3 && w < 50) {
        monthLabels.push(
          `<text style="fill:#94a3b8;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;font-size:10px;font-weight:500;" x="${x}" y="11">${escapeXml(months[m])}</text>`
        );
        lastMonth = m;
        lastLabelWeek = w;
      }

      let fill = '#151a2a';
      if (count > 0) {
        if (count >= 15) fill = '#fbbf24';
        else if (count >= 8) fill = '#f59e0b';
        else if (count >= 4) fill = '#d97706';
        else fill = '#92400e';
      }

      const safeCount = escapeXml(count);
      const safeDate = escapeXml(dateStr);

      rects.push(
        `<rect style="fill:${fill};" data-score="${safeCount}" data-date="${safeDate}" x="${x}" y="${y}" width="10" height="10" rx="2"><title>${safeCount} submissions on ${safeDate}</title></rect>`
      );

      current.setDate(current.getDate() + 1);
    }
  }

  const svgWidth = 678;
  const svgHeight = 126;
  const legendX = svgWidth - 118;
  const legendY = svgHeight - 12;
  const leetColors = ['#151a2a', '#92400e', '#d97706', '#f59e0b', '#fbbf24'];

  const legendSvg = `
    <text x="${legendX - 30}" y="${legendY + 7}" fill="#94a3b8" font-family="monospace" font-size="9">Less</text>
    ${leetColors.map((c, i) => `<rect x="${legendX + i * 11}" y="${legendY}" width="8" height="8" rx="1.5" fill="${c}"/>`).join('')}
    <text x="${legendX + 5 * 11 + 5}" y="${legendY + 7}" fill="#94a3b8" font-family="monospace" font-size="9">More</text>
  `;

  const summarySvg = `
    <text x="27" y="${legendY + 7}" fill="#cbd5e1" font-family="monospace" font-size="10" font-weight="bold">
      ${escapeXml(totalSubmissions)} submissions in the last year
    </text>
  `;

  return `<?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LeetCode submission chart for ${escapeXml(LOCKED_LEETCODE_USERNAME)}" width="100%" height="100%" viewBox="0 0 ${svgWidth} ${svgHeight}">
  <style>
    rect { transition: transform 0.15s ease, opacity 0.15s ease; }
    rect:hover { opacity: 0.85; stroke: #fcd34d; stroke-width: 1px; }
  </style>
  <rect width="100%" height="100%" fill="transparent"/>
  <text style="fill:#94a3b8;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;font-size:9.5px;" x="0" y="40">Mon</text>
  <text style="fill:#94a3b8;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;font-size:9.5px;" x="0" y="64">Wed</text>
  <text style="fill:#94a3b8;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;font-size:9.5px;" x="0" y="89">Fri</text>
  ${monthLabels.join('\n  ')}
  ${rects.join('\n  ')}
  ${summarySvg}
  ${legendSvg}
</svg>`;
}

export async function GET(req?: NextRequest) {
  const ip = req ? getClientIp(req) : 'unknown';
  const rateLimit = await checkDistributedRateLimit({
    key: `leetcode-chart:${ip}`,
    max: 60,
    windowMs: 60_000,
  });

  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetInSeconds) } }
    );
  }

  const username = LOCKED_LEETCODE_USERNAME;

  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      body: JSON.stringify({
        query: `
          query userProfileCalendar($username: String!) {
            matchedUser(username: $username) {
              userCalendar {
                streak
                totalActiveDays
                submissionCalendar
              }
            }
          }
        `,
        variables: { username },
      }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      throw new Error(`LeetCode GraphQL error: ${res.statusText}`);
    }

    const json = await res.json();
    const calendarStr = json?.data?.matchedUser?.userCalendar?.submissionCalendar;
    let submissionMap: Record<string, number> = FALLBACK_SUBMISSIONS;

    if (typeof calendarStr === 'string' && calendarStr.length > 0) {
      try {
        const parsed = JSON.parse(calendarStr);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          submissionMap = parsed as Record<string, number>;
        }
      } catch {
        submissionMap = FALLBACK_SUBMISSIONS;
      }
    }

    const svg = generateCalendarSvg(submissionMap);

    return new NextResponse(svg, {
      status: 200,
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
        'Content-Security-Policy': SVG_CSP,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.warn('[LEETCODE CHART WARNING] Fallback engaged:', err instanceof Error ? err.message : String(err));
    const fallbackSvg = generateCalendarSvg(FALLBACK_SUBMISSIONS);
    return new NextResponse(fallbackSvg, {
      status: 200,
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
        'Content-Security-Policy': SVG_CSP,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
}
