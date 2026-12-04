import { EventEmitter } from 'events';
import { getDbPool } from '@/lib/db';

declare global {
  var __portfolio_event_emitter: EventEmitter | undefined;
  var __portfolio_db_watcher_timer: ReturnType<typeof setInterval> | undefined;
  var __portfolio_db_last_hash: string | null | undefined;
  var __portfolio_db_last_local_notify: number | undefined;
  var __portfolio_db_watcher_inflight: boolean | undefined;
}

if (!global.__portfolio_event_emitter) {
  global.__portfolio_event_emitter = new EventEmitter();
  global.__portfolio_event_emitter.setMaxListeners(100);
}

export const portfolioEvents = global.__portfolio_event_emitter;

const DB_WATCH_INTERVAL_MS = 15_000;
const LOCAL_NOTIFY_DEDUP_MS = 2_500;

export function notifyDataChanged(detail?: { table?: string; action?: string }): void {
  global.__portfolio_db_last_local_notify = Date.now();
  const payload = {
    timestamp: Date.now(),
    detail: detail || { table: 'all', action: 'update' },
  };
  portfolioEvents.emit('portfolio_update', payload);
}

/**
 * Computes a lightweight MD5 fingerprint across all public portfolio tables
 * so cross-process writes (stdio MCP, separate serverless instances, direct SQL)
 * are detected promptly without polling when no SSE clients are connected.
 */
export async function getPortfolioDataVersion(): Promise<string | null> {
  if (!process.env.DATABASE_URL || process.env.VITEST === 'true') {
    return null;
  }

  try {
    const pool = getDbPool();
    const res = await pool.query<{ version: string }>(`
      SELECT md5(
        COALESCE((SELECT json_agg(t ORDER BY t.id)::text FROM public.profile t), '') || '|' ||
        COALESCE((SELECT json_agg(t ORDER BY t.id)::text FROM public.projects t), '') || '|' ||
        COALESCE((SELECT json_agg(t ORDER BY t.id)::text FROM public.skills t), '') || '|' ||
        COALESCE((SELECT json_agg(t ORDER BY t.id)::text FROM public.experience t), '') || '|' ||
        COALESCE((SELECT json_agg(t ORDER BY t.id)::text FROM public.certificates t), '')
      ) AS version;
    `);
    return res.rows[0]?.version || null;
  } catch {
    return null;
  }
}

async function pollDatabaseVersionOnce(): Promise<void> {
  if (global.__portfolio_db_watcher_inflight) return;
  if (portfolioEvents.listenerCount('portfolio_update') === 0) {
    stopDatabaseWatcherIfIdle();
    return;
  }

  global.__portfolio_db_watcher_inflight = true;
  try {
    const currentHash = await getPortfolioDataVersion();
    if (!currentHash) return;
    if (portfolioEvents.listenerCount('portfolio_update') === 0) return;

    const previousHash = global.__portfolio_db_last_hash;
    global.__portfolio_db_last_hash = currentHash;

    if (previousHash && previousHash !== currentHash) {
      const sinceLocalNotify = Date.now() - (global.__portfolio_db_last_local_notify || 0);
      if (sinceLocalNotify >= LOCAL_NOTIFY_DEDUP_MS) {
        portfolioEvents.emit('portfolio_update', {
          timestamp: Date.now(),
          detail: { table: 'database', action: 'sync' },
          version: currentHash,
        });
      }
    }
  } finally {
    global.__portfolio_db_watcher_inflight = false;
  }
}

/**
 * Starts a single shared database change watcher only while at least one SSE client
 * is listening. Stops automatically when all clients disconnect.
 */
export function ensureDatabaseWatcher(): void {
  if (!process.env.DATABASE_URL || process.env.VITEST === 'true') {
    return;
  }
  if (global.__portfolio_db_watcher_timer) {
    return;
  }

  // Seed baseline hash immediately so the first real change is detected cleanly
  void pollDatabaseVersionOnce();

  const timer = setInterval(() => {
    void pollDatabaseVersionOnce();
  }, DB_WATCH_INTERVAL_MS);
  timer.unref?.();
  global.__portfolio_db_watcher_timer = timer;
}

export function stopDatabaseWatcherIfIdle(): void {
  if (portfolioEvents.listenerCount('portfolio_update') > 0) {
    return;
  }
  if (global.__portfolio_db_watcher_timer) {
    clearInterval(global.__portfolio_db_watcher_timer);
    global.__portfolio_db_watcher_timer = undefined;
  }
  global.__portfolio_db_last_hash = undefined;
}

/**
 * Retained as a backwards-compatible helper; watcher activates on demand via `ensureDatabaseWatcher()`.
 */
export function initDatabaseWatcher(): void {
  ensureDatabaseWatcher();
}
