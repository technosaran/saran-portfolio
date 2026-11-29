import { NextRequest } from 'next/server';

export type CsrfVerificationResult =
  | { ok: true }
  | { ok: false; status: number; error: string };

function getAllowedHosts(req: NextRequest): Set<string> {
  const allowedHosts = new Set<string>();

  const forwardedHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedHost) {
    allowedHosts.add(forwardedHost);
  }

  const hostHeader = req.headers.get('host')?.trim().toLowerCase();
  if (hostHeader) {
    allowedHosts.add(hostHeader);
  }

  if (req.nextUrl?.host) {
    allowedHosts.add(req.nextUrl.host.toLowerCase());
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // Ignore malformed NEXT_PUBLIC_SITE_URL
    }
  }

  return allowedHosts;
}

function parseHttpOriginHost(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.host.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Verifies that a mutating request originates from the same allowed host
 * and optionally enforces `application/json` content type.
 */
export function verifySameOriginRequest(
  req: NextRequest,
  options?: { requireJson?: boolean }
): CsrfVerificationResult {
  const secFetchSite = req.headers.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite === 'cross-site') {
    return { ok: false, status: 403, error: 'Forbidden: Cross-site request rejected' };
  }

  const allowedHosts = getAllowedHosts(req);
  const origin = req.headers.get('origin');
  const referer = req.headers.get('referer');

  if (origin !== null) {
    const originHost = parseHttpOriginHost(origin);
    if (!originHost || !allowedHosts.has(originHost)) {
      return { ok: false, status: 403, error: 'Forbidden: Origin mismatch' };
    }
  } else if (referer !== null) {
    const refererHost = parseHttpOriginHost(referer);
    if (!refererHost || !allowedHosts.has(refererHost)) {
      return { ok: false, status: 403, error: 'Forbidden: Referer mismatch' };
    }
  } else {
    return { ok: false, status: 403, error: 'Forbidden: Missing origin header' };
  }

  if (options?.requireJson) {
    const contentType = req.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return {
        ok: false,
        status: 415,
        error: 'Unsupported Media Type: application/json required',
      };
    }
  }

  return { ok: true };
}
