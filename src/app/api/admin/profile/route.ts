import { NextRequest } from 'next/server';
import { profileService } from '@/services/profile.service';
import { profileUpdateSchema } from '@/lib/validation/schemas';
import {
  ensureNonEmptyUpdate,
  handleAdminRouteError,
  noStoreJson,
  parseAdminJsonBody,
  requireVerifiedAdminMutation,
} from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest) {
  const auth = await requireVerifiedAdminMutation(req, { requireJson: true });
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const parsedBody = await parseAdminJsonBody(req);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = profileUpdateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid profile payload' },
        400
      );
    }

    const nonEmpty = ensureNonEmptyUpdate(validation.data);
    if (!nonEmpty.ok) {
      return nonEmpty.response;
    }

    const updated = await profileService.updateProfile(nonEmpty.data);
    return noStoreJson({ success: true, profile: updated });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[PROFILE PUT API ERROR]',
      'Profile',
      'Database error updating profile'
    );
  }
}
