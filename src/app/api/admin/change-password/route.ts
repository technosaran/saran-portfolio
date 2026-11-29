import { NextRequest } from 'next/server';
import { authService } from '@/services/auth.service';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { changePasswordSchema } from '@/lib/validation/schemas';
import {
  noStoreJson,
  parseAdminJsonBody,
  requireVerifiedAdminMutation,
} from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await requireVerifiedAdminMutation(req, { requireJson: true });
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const parsedBody = await parseAdminJsonBody(req);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = changePasswordSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid password payload' },
        400
      );
    }

    const { currentPassword, newPassword } = validation.data;
    const isCurrentValid = await authService.verifyCurrentPassword(auth.email, currentPassword);
    if (!isCurrentValid) {
      return noStoreJson({ success: false, error: 'Current password is incorrect.' }, 401);
    }

    const updated = await authService.changePassword(auth.email, newPassword);
    if (!updated) {
      return noStoreJson({ success: false, error: 'Admin account not found' }, 404);
    }

    const response = noStoreJson({
      success: true,
      message: 'Password updated successfully. Please sign in again.',
    });

    response.cookies.set({
      name: AUTH_CONFIG.COOKIE_NAME,
      value: '',
      httpOnly: true,
      path: '/',
      maxAge: 0,
      expires: new Date(0),
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (err: unknown) {
    console.error('[CHANGE PASSWORD API ERROR]', err);
    return noStoreJson({ success: false, error: 'Failed to update password' }, 500);
  }
}
