import { NextRequest } from 'next/server';
import { authService } from '@/services/auth.service';
import { changePasswordSchema } from '@/lib/validation/schemas';
import {
  buildAdminSessionCookieOptions,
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

    response.cookies.set(buildAdminSessionCookieOptions(req, '', 0));

    return response;
  } catch (err: unknown) {
    console.error('[CHANGE PASSWORD API ERROR]', err);
    return noStoreJson({ success: false, error: 'Failed to update password' }, 500);
  }
}
