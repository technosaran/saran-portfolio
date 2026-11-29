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
