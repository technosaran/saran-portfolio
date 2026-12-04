import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { verifySessionSignature } from '@/lib/auth/token';

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function buildPageCspHeader(nonce: string): string {
  const isDev = process.env.NODE_ENV !== 'production';
  const isVercelRuntime = Boolean(process.env.VERCEL);
  const hasGa = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim());

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}${hasGa ? ' https://www.googletagmanager.com' : ''} https://va.vercel-scripts.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${hasGa ? ' https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com' : ''} https://vitals.vercel-insights.com`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(isVercelRuntime ? ['upgrade-insecure-requests'] : []),
  ];

  return directives.join('; ').replace(/\s{2,}/g, ' ').trim();
}

function withAdminSecurityHeaders(res: NextResponse, noStore = false): NextResponse {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (noStore) {
    res.headers.set('Cache-Control', 'no-store');
  }
  return res;
}

function nextWithNonceCsp(request: NextRequest, nonce: string, csp: string): NextResponse {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  const isApiRoute = pathname === '/api' || pathname.startsWith('/api/');
  const isApiAdmin = pathname === '/api/admin' || pathname.startsWith('/api/admin/');
  const isApiAdminLogin = pathname === '/api/admin/login' || pathname.startsWith('/api/admin/login/');
  const isSvgChartRoute = pathname === '/api/github-chart' || pathname === '/api/leetcode-chart';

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

    const res = withAdminSecurityHeaders(NextResponse.next(), true);
    res.headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    return res;
  }

  if (isApiRoute) {
    const res = withAdminSecurityHeaders(NextResponse.next(), isApiAdmin);
    if (!isSvgChartRoute) {
      res.headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    }
    return res;
  }

  const nonce = generateNonce();
  const csp = buildPageCspHeader(nonce);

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

    return withAdminSecurityHeaders(nextWithNonceCsp(request, nonce, csp), true);
  }

  const response = nextWithNonceCsp(request, nonce, csp);
  if (isAdminPage) {
    return withAdminSecurityHeaders(response, false);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|models/|favicon.ico|favicon.svg|icon|apple-icon|apple-touch-icon.png|manifest.webmanifest|robots.txt|sitemap.xml|llms.txt|resume.pdf|opengraph-image|twitter-image).*)',
  ],
};
