import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { verifySessionSignature } from '@/lib/auth/token';

function withAdminSecurityHeaders(res: NextResponse, noStore = false): NextResponse {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (noStore) {
    res.headers.set('Cache-Control', 'no-store');
  }
  return res;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminLoginPage = pathname === '/admin/login' || pathname.startsWith('/admin/login/');

  if (isAdminPage && !isAdminLoginPage) {
    const token = request.cookies.get(AUTH_CONFIG.COOKIE_NAME)?.value;
    let validSignature = false;

    if (token) {
      try {
        validSignature = verifySessionSignature(token);
      } catch (err) {
        console.error('[PROXY ADMIN PAGE ERROR]', err);
        validSignature = false;
      }
    }

    if (!validSignature) {
      const loginUrl = new URL('/admin/login', request.url);
      return withAdminSecurityHeaders(NextResponse.redirect(loginUrl), true);
    }

    return withAdminSecurityHeaders(NextResponse.next(), true);
  }

  const isApiAdmin = pathname === '/api/admin' || pathname.startsWith('/api/admin/');
  const isApiAdminLogin = pathname === '/api/admin/login' || pathname.startsWith('/api/admin/login/');

  if (isApiAdmin && !isApiAdminLogin) {
    const token = request.cookies.get(AUTH_CONFIG.COOKIE_NAME)?.value;
    if (!token) {
      return withAdminSecurityHeaders(
        NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 }),
        true
      );
    }

    let validSignature = false;
    try {
      validSignature = verifySessionSignature(token);
    } catch (err) {
      console.error('[PROXY ADMIN API ERROR]', err);
      return withAdminSecurityHeaders(
        NextResponse.json({ success: false, error: 'Authentication service unavailable' }, { status: 500 }),
        true
      );
    }

    if (!validSignature) {
      return withAdminSecurityHeaders(
        NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 }),
        true
      );
    }

    return withAdminSecurityHeaders(NextResponse.next(), true);
  }

  // Remaining matched routes (/admin/login and public /api/*): prevent search indexing; do not inject wildcard CORS.
  return withAdminSecurityHeaders(NextResponse.next(), isAdminPage || isApiAdmin);
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
