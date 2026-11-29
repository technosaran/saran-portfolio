import { NextRequest, NextResponse } from 'next/server';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { requireAdminAuth } from '@/lib/security/guards';
import { parsePositiveIntId } from '@/lib/security/sanitize';

export const ADMIN_NO_STORE_HEADER = 'no-store';

/**
 * Attaches `Cache-Control: no-store` to an existing NextResponse.
 */
export function withNoStore(res: NextResponse): NextResponse {
  res.headers.set('Cache-Control', ADMIN_NO_STORE_HEADER);
  return res;
}

/**
 * Returns a JSON response with `Cache-Control: no-store`.
 */
export function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': ADMIN_NO_STORE_HEADER,
    },
  });
}

/**
 * Enforces same-origin CSRF checks before admin session validation for mutating admin endpoints.
 */
export async function requireVerifiedAdminMutation(
  req: NextRequest,
  options: { requireJson: boolean }
): Promise<{ authorized: true; email: string } | { authorized: false; response: NextResponse }> {
  const csrf = verifySameOriginRequest(req, { requireJson: options.requireJson });
  if (!csrf.ok) {
    return {
      authorized: false,
      response: noStoreJson({ success: false, error: csrf.error }, csrf.status),
    };
  }

  const auth = await requireAdminAuth(req);
  if (!auth.authorized) {
    return {
      authorized: false,
      response: withNoStore(auth.response),
    };
  }

  return auth;
}

/**
 * Safely parses a JSON object payload from an admin request.
 */
export async function parseAdminJsonBody(
  req: NextRequest
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const json = await req.json().catch(() => null);
  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    return {
      ok: false,
      response: noStoreJson({ success: false, error: 'Malformed JSON payload' }, 400),
    };
  }
  return { ok: true, data: json };
}

/**
 * Validates and parses a positive INT4 route `[id]` parameter.
 */
export async function parseRouteIdParam(
  params: Promise<{ id: string }>
): Promise<{ ok: true; id: number } | { ok: false; response: NextResponse }> {
  const { id } = await params;
  const numericId = parsePositiveIntId(id);
  if (numericId === null) {
    return {
      ok: false,
      response: noStoreJson({ success: false, error: 'Invalid ID parameter' }, 400),
    };
  }
  return { ok: true, id: numericId };
}

const KNOWN_NOT_FOUND_RE = /^(?:Project|Skill|Experience|Certificate)(?: with ID \d+)? not found$/i;
const KNOWN_CONFLICT_RE =
  /^(?:Project|Skill|Experience record|Certificate)\b.*already exists$/i;

/**
 * Logs unexpected errors server-side and returns sanitized 404/409/500 responses without raw `err.message`.
 */
export function handleAdminRouteError(
  err: unknown,
  logContext: string,
  resourceName: string,
  fallbackError: string
): NextResponse {
  console.error(logContext, err);

  if (err instanceof Error) {
    const pgCode = (err as { code?: string }).code;
    if (pgCode === '23505' || KNOWN_CONFLICT_RE.test(err.message)) {
      return noStoreJson({ success: false, error: `${resourceName} already exists` }, 409);
    }

    if (KNOWN_NOT_FOUND_RE.test(err.message)) {
      return noStoreJson({ success: false, error: `${resourceName} not found` }, 404);
    }
  }

  return noStoreJson({ success: false, error: fallbackError }, 500);
}
