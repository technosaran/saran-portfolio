import { NextRequest } from 'next/server';
import { authService } from '@/services/auth.service';
import { adminLoginSchema } from '@/lib/validation/schemas';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { getClientIp } from '@/lib/security/sanitize';
import { noStoreJson, parseAdminJsonBody } from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const csrf = verifySameOriginRequest(req, { requireJson: true });
  if (!csrf.ok) {
    return noStoreJson({ success: false, error: csrf.error }, csrf.status);
  }

  try {
    const parsedBody = await parseAdminJsonBody(req);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = adminLoginSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
        400
      );
    }

    const { email, password } = validation.data;
    const ip = getClientIp(req);
    const userAgent = req.headers.get('user-agent');

    const result = await authService.authenticate(email, password, ip, userAgent);

    if (!result.success || !result.token) {
      return noStoreJson({ success: false, error: result.error }, result.status);
    }

    const response = noStoreJson({
      success: true,
      message: 'Authenticated successfully',
      email: email.toLowerCase(),
    });

    response.cookies.set({
      name: AUTH_CONFIG.COOKIE_NAME,
      value: result.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: AUTH_CONFIG.SESSION_DURATION_DAYS * 24 * 60 * 60,
    });

    return response;
  } catch (err: unknown) {
    console.error('[LOGIN API ERROR]', err);
    return noStoreJson({ success: false, error: 'Authentication service error' }, 500);
  }
}
