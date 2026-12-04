import { NextRequest } from 'next/server';
import { authService } from '@/services/auth.service';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { buildAdminSessionCookieOptions, noStoreJson } from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const csrf = verifySameOriginRequest(req, { requireJson: false });
  if (!csrf.ok) {
    return noStoreJson({ success: false, error: csrf.error }, csrf.status);
  }

  try {
    const token = req.cookies.get(AUTH_CONFIG.COOKIE_NAME)?.value;
    if (token) {
      await authService.logout(token);
    }

    const res = noStoreJson({ success: true, message: 'Logged out successfully' });
    res.cookies.set(buildAdminSessionCookieOptions(req, '', 0));

    return res;
  } catch (err: unknown) {
    console.error('[LOGOUT API ERROR]', err);
    return noStoreJson({ success: false, error: 'Failed to log out' }, 500);
  }
}
