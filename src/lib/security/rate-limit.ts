import { getDbPool } from '@/lib/db';

interface RateLimitRecord {
  timestamps: number[];
  windowMs: number;
}

export const MAX_ENTRIES = 10000;
const STALE_RECORD_AGE_MS = 30 * 60 * 1000;

const rateLimitMap = new Map<string, RateLimitRecord>();

// Cleanup stale entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitMap.entries()) {
      record.timestamps = record.timestamps.filter((t) => now - t < STALE_RECORD_AGE_MS);
      if (record.timestamps.length === 0) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref?.();
}

function pruneExpiredForCapacity(now: number): void {
  for (const [entryKey, record] of rateLimitMap.entries()) {
    record.timestamps = record.timestamps.filter((t) => now - t < record.windowMs);
    if (record.timestamps.length === 0) {
      rateLimitMap.delete(entryKey);
    }
  }
}

export function clearRateLimitsForTest(): void {
  rateLimitMap.clear();
}

export interface RateLimitOptions {
  key: string;
  max: number;
  windowMs: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetInSeconds: number;
}

export function checkRateLimit({ key, max, windowMs }: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  let record = rateLimitMap.get(key);

  if (!record) {
    if (rateLimitMap.size >= MAX_ENTRIES) {
      pruneExpiredForCapacity(now);
      while (rateLimitMap.size >= MAX_ENTRIES) {
        const oldestKey = rateLimitMap.keys().next().value;
        if (oldestKey === undefined) break;
        rateLimitMap.delete(oldestKey);
      }
    }
    record = { timestamps: [], windowMs };
    rateLimitMap.set(key, record);
  } else {
    record.windowMs = windowMs;
  }

  // Filter out timestamps outside window
  record.timestamps = record.timestamps.filter((t) => now - t < windowMs);

  if (record.timestamps.length >= max) {
    const oldestTimestamp = record.timestamps[0];
    const resetInSeconds = Math.ceil((oldestTimestamp + windowMs - now) / 1000);
    return {
      success: false,
      remaining: 0,
      resetInSeconds: Math.max(1, resetInSeconds),
    };
  }

  record.timestamps.push(now);
  const remaining = max - record.timestamps.length;
  const resetInSeconds = Math.ceil(windowMs / 1000);

  return {
    success: true,
    remaining,
    resetInSeconds,
  };
}

/**
 * Distributed PostgreSQL-backed rate limiter for serverless deployments.
 * Falls back gracefully to in-memory `checkRateLimit` in unit tests or when `DATABASE_URL` is unset/unreachable.
 */
export async function checkDistributedRateLimit(
  options: RateLimitOptions
): Promise<RateLimitResult> {
  if (!process.env.DATABASE_URL || process.env.VITEST === 'true') {
    return checkRateLimit(options);
  }

  const safeKey = options.key.slice(0, 240);
  const windowMs = Math.max(1000, Math.floor(options.windowMs));

  try {
    const pool = getDbPool();
    const res = await pool.query<{ count: number; reset_seconds: number }>(
      `
      INSERT INTO public.rate_limits (key, count, reset_at)
      VALUES ($1, 1, NOW() + ($2::bigint * INTERVAL '1 millisecond'))
      ON CONFLICT (key) DO UPDATE
        SET count = CASE
              WHEN public.rate_limits.reset_at <= NOW() THEN 1
              ELSE public.rate_limits.count + 1
            END,
            reset_at = CASE
              WHEN public.rate_limits.reset_at <= NOW() THEN NOW() + ($2::bigint * INTERVAL '1 millisecond')
              ELSE public.rate_limits.reset_at
            END
      RETURNING count, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - NOW()))))::int AS reset_seconds;
      `,
      [safeKey, windowMs]
    );

    // Opportunistically prune expired rate limit rows (~1% of requests)
    if (Math.random() < 0.01) {
      pool.query('DELETE FROM public.rate_limits WHERE reset_at <= NOW()').catch(() => {});
    }

    const row = res.rows[0];
    if (!row) {
      return checkRateLimit(options);
    }

    const count = Number(row.count) || 1;
    const resetInSeconds = Math.max(1, Number(row.reset_seconds) || Math.ceil(windowMs / 1000));

    if (count > options.max) {
      return {
        success: false,
        remaining: 0,
        resetInSeconds,
      };
    }

    return {
      success: true,
      remaining: Math.max(0, options.max - count),
      resetInSeconds,
    };
  } catch (err) {
    console.warn(
      '[RATE LIMIT DB FALLBACK]',
      err instanceof Error ? err.message : String(err)
    );
    return checkRateLimit(options);
  }
}
