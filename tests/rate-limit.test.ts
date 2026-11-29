import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  checkRateLimit,
  clearRateLimitsForTest,
  MAX_ENTRIES,
} from '../src/lib/security/rate-limit';

describe('Sliding Window Rate Limiter', () => {
  beforeEach(() => {
    clearRateLimitsForTest();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows requests within max threshold', () => {
    const key = 'test-ip-1';
    const res1 = checkRateLimit({ key, max: 3, windowMs: 10000 });
    expect(res1.success).toBe(true);
    expect(res1.remaining).toBe(2);

    const res2 = checkRateLimit({ key, max: 3, windowMs: 10000 });
    expect(res2.success).toBe(true);
    expect(res2.remaining).toBe(1);

    const res3 = checkRateLimit({ key, max: 3, windowMs: 10000 });
    expect(res3.success).toBe(true);
    expect(res3.remaining).toBe(0);
  });

  it('throttles requests that exceed max threshold', () => {
    const key = 'test-ip-blocked';
    checkRateLimit({ key, max: 2, windowMs: 10000 });
    checkRateLimit({ key, max: 2, windowMs: 10000 });

    const blocked = checkRateLimit({ key, max: 2, windowMs: 10000 });
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.resetInSeconds).toBeGreaterThan(0);
  });

  it('evicts the oldest key when map reaches MAX_ENTRIES with active records', () => {
    // Fill key-0 to its limit so it is blocked while active
    expect(checkRateLimit({ key: 'key-0', max: 1, windowMs: 60_000 }).success).toBe(true);
    expect(checkRateLimit({ key: 'key-0', max: 1, windowMs: 60_000 }).success).toBe(false);

    // Fill remaining capacity up to MAX_ENTRIES
    for (let i = 1; i < MAX_ENTRIES; i++) {
      checkRateLimit({ key: `key-${i}`, max: 1, windowMs: 60_000 });
    }

    // Adding one more new key must evict the oldest entry (key-0)
    expect(checkRateLimit({ key: 'key-overflow', max: 1, windowMs: 60_000 }).success).toBe(true);

    // key-0 was evicted so its counter starts fresh
    expect(checkRateLimit({ key: 'key-0', max: 1, windowMs: 60_000 }).success).toBe(true);

    // Recent key-overflow was NOT evicted and remains blocked
    expect(checkRateLimit({ key: 'key-overflow', max: 1, windowMs: 60_000 }).success).toBe(false);
  });

  it('prunes expired entries before evicting active entries at MAX_ENTRIES', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-29T00:00:00Z'));

    // Insert 1 active long-window key first (oldest insertion)
    expect(checkRateLimit({ key: 'active-oldest', max: 1, windowMs: 60_000 }).success).toBe(true);
    expect(checkRateLimit({ key: 'active-oldest', max: 1, windowMs: 60_000 }).success).toBe(false);

    // Fill remaining entries with short-lived 100ms windows
    for (let i = 1; i < MAX_ENTRIES; i++) {
      checkRateLimit({ key: `short-${i}`, max: 1, windowMs: 100 });
    }

    // Advance time so short-lived keys expire, while active-oldest is still valid
    vi.advanceTimersByTime(500);

    // Inserting a new key should prune expired short-* entries and preserve active-oldest
    expect(checkRateLimit({ key: 'fresh-key', max: 1, windowMs: 60_000 }).success).toBe(true);
    expect(checkRateLimit({ key: 'active-oldest', max: 1, windowMs: 60_000 }).success).toBe(false);
  });
});
