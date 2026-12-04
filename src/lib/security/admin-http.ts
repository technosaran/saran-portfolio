import { NextRequest, NextResponse } from 'next/server';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { requireAdminAuth } from '@/lib/security/guards';
import { parsePositiveIntId } from '@/lib/security/sanitize';

export const ADMIN_NO_STORE_HEADER = 'no-store';

/**
 * Determines whether session cookies should carry the `Secure` attribute.
 * Always true in production except plain-HTTP local loopback (`localhost` / `127.0.0.1`)
 * so local `next start` previews work across Safari/WebViews while production stays HTTPS-only.
 */
export function shouldUseSecureAdminCookie(req: NextRequest): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return false;
  }

  const forwardedProto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedProto === 'https' || req.nextUrl.protocol === 'https:') {
    return true;
  }

  const host = (
    req.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    req.headers.get('host') ||
    req.nextUrl.hostname ||
    ''
  )
    .toLowerCase()
    .split(':')[0];

  return host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]';
}

/**
 * Builds consistent `HttpOnly`, `SameSite=Strict` session cookie options.
 */
export function buildAdminSessionCookieOptions(
  req: NextRequest,
  value: string,
  maxAgeSeconds: number
) {
  return {
    name: AUTH_CONFIG.COOKIE_NAME,
    value,
    httpOnly: true,
    secure: shouldUseSecureAdminCookie(req),
    sameSite: 'strict' as const,
    path: '/',
    maxAge: maxAgeSeconds,
    ...(maxAgeSeconds <= 0 ? { expires: new Date(0) } : {}),
  };
}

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

export const DEFAULT_ADMIN_MAX_BODY_BYTES = 65_536;

/**
 * Reads and parses a JSON object body while enforcing a strict byte-size limit before JSON.parse.
 */
export async function parseJsonBodyWithLimit(
  req: NextRequest,
  maxBytes: number
): Promise<{ ok: true; data: unknown } | { ok: false; status: 400 | 413; error: string }> {
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return { ok: false, status: 413, error: 'Payload too large' };
    }
  }

  let rawText: string | null = null;
  if (req.body) {
    try {
      const reader = req.body.getReader();
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel().catch(() => undefined);
            return { ok: false, status: 413, error: 'Payload too large' };
          }
          chunks.push(Buffer.from(value.buffer, value.byteOffset, value.byteLength));
        }
      }
      rawText = Buffer.concat(chunks, totalBytes).toString('utf8');
    } catch {
      rawText = null;
    }
  } else {
    rawText = await req.text().catch(() => null);
    if (rawText !== null && Buffer.byteLength(rawText, 'utf8') > maxBytes) {
      return { ok: false, status: 413, error: 'Payload too large' };
    }
  }

  if (rawText === null) {
    return { ok: false, status: 400, error: 'Malformed JSON payload' };
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return { ok: false, status: 400, error: 'Malformed JSON payload' };
  }

  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    return { ok: false, status: 400, error: 'Malformed JSON payload' };
  }

  return { ok: true, data: json };
}

/**
 * Safely parses a JSON object payload from an admin request with a 64 KB cap.
 */
export async function parseAdminJsonBody(
  req: NextRequest,
  maxBytes = DEFAULT_ADMIN_MAX_BODY_BYTES
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const parsed = await parseJsonBodyWithLimit(req, maxBytes);
  if (!parsed.ok) {
    return {
      ok: false,
      response: noStoreJson({ success: false, error: parsed.error }, parsed.status),
    };
  }
  return { ok: true, data: parsed.data };
}

/**
 * Validates that a parsed partial-update object includes at least one defined field
 * and strips `undefined` entries so ORM `.set()` never receives an empty or sparse payload.
 */
export function ensureNonEmptyUpdate<T extends Record<string, unknown>>(
  data: T
): { ok: true; data: Partial<T> } | { ok: false; response: NextResponse } {
  const cleaned: Partial<T> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      (cleaned as Record<string, unknown>)[key] = value;
    }
  }
  if (Object.keys(cleaned).length === 0) {
    return {
      ok: false,
      response: noStoreJson({ success: false, error: 'Provide at least one field to update' }, 400),
    };
  }
  return { ok: true, data: cleaned };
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
 * Extracts a PostgreSQL SQLSTATE error code from either direct `pg` errors
 * or wrapped `DrizzleQueryError` instances (which store the driver error on `.cause`).
 */
export function getPostgresErrorCode(err: unknown): string | undefined {
  let current: unknown = err;
  for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth++) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === 'string' && code.length > 0) {
      return code;
    }
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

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

  const pgCode = getPostgresErrorCode(err);
  if (pgCode === '23505') {
    return noStoreJson({ success: false, error: `${resourceName} already exists` }, 409);
  }
  if (pgCode === '22P02' || pgCode === '22021') {
    return noStoreJson({ success: false, error: `Invalid ${resourceName.toLowerCase()} input` }, 400);
  }

  if (err instanceof Error) {
    if (KNOWN_CONFLICT_RE.test(err.message)) {
      return noStoreJson({ success: false, error: `${resourceName} already exists` }, 409);
    }

    if (KNOWN_NOT_FOUND_RE.test(err.message)) {
      return noStoreJson({ success: false, error: `${resourceName} not found` }, 404);
    }
  }

  return noStoreJson({ success: false, error: fallbackError }, 500);
}
