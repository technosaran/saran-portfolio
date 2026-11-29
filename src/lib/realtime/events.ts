import { EventEmitter } from 'events';

declare global {
  var __portfolio_event_emitter: EventEmitter | undefined;
}

if (!global.__portfolio_event_emitter) {
  global.__portfolio_event_emitter = new EventEmitter();
  global.__portfolio_event_emitter.setMaxListeners(100);
}

export const portfolioEvents = global.__portfolio_event_emitter;

export function notifyDataChanged(detail?: { table?: string; action?: string }): void {
  const payload = {
    timestamp: Date.now(),
    detail: detail || { table: 'all', action: 'update' },
  };
  portfolioEvents.emit('portfolio_update', payload);
}

/**
 * Retained as a backwards-compatible no-op; updates are emitted purely on writes via `notifyDataChanged()`.
 */
export function initDatabaseWatcher(): void {
  // Intentionally disabled polling to prevent unnecessary database load in serverless environments.
}
