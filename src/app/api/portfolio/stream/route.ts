import { NextRequest, NextResponse } from 'next/server';
import {
  portfolioEvents,
  ensureDatabaseWatcher,
  stopDatabaseWatcherIfIdle,
} from '@/lib/realtime/events';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_ACTIVE_LISTENERS = 50;
const STREAM_MAX_AGE_MS = 5 * 60 * 1000;
const HEARTBEAT_INTERVAL_MS = 15_000;

export async function GET(req: NextRequest | Request) {
  const ip = getClientIp(req);
  const rateLimit = await checkDistributedRateLimit({
    key: `portfolio-stream:${ip}`,
    max: 20,
    windowMs: 60_000,
  });

  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetInSeconds) } }
    );
  }

  if (portfolioEvents.listenerCount('portfolio_update') >= MAX_ACTIVE_LISTENERS) {
    return NextResponse.json(
      { error: 'Too many active stream connections' },
      { status: 503, headers: { 'Retry-After': '30' } }
    );
  }

  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      let cleanedUp = false;

      const onChange = (payload: unknown) => {
        if (cleanedUp) return;
        try {
          const msg = `data: ${JSON.stringify({ type: 'update', payload, timestamp: Date.now() })}\n\n`;
          controller.enqueue(encoder.encode(msg));
        } catch {
          cleanup();
        }
      };

      const heartbeatInterval = setInterval(() => {
        if (cleanedUp) return;
        try {
          controller.enqueue(encoder.encode(': keepalive\n\n'));
        } catch {
          cleanup();
        }
      }, HEARTBEAT_INTERVAL_MS);
      heartbeatInterval.unref?.();

      const maxAgeTimeout = setTimeout(() => {
        cleanup();
        try {
          controller.close();
        } catch {
          // already closed
        }
      }, STREAM_MAX_AGE_MS);
      maxAgeTimeout.unref?.();

      const handleAbort = () => {
        cleanup();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      cleanup = () => {
        if (cleanedUp) return;
        cleanedUp = true;
        portfolioEvents.off('portfolio_update', onChange);
        stopDatabaseWatcherIfIdle();
        clearInterval(heartbeatInterval);
        clearTimeout(maxAgeTimeout);
        req.signal?.removeEventListener('abort', handleAbort);
      };

      portfolioEvents.on('portfolio_update', onChange);
      ensureDatabaseWatcher();
      req.signal?.addEventListener('abort', handleAbort, { once: true });

      if (req.signal?.aborted) {
        handleAbort();
        return;
      }

      // Initial connect event
      const initialPayload = `data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`;
      controller.enqueue(encoder.encode(initialPayload));
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform, no-store, must-revalidate',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
