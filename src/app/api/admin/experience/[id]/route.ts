import { NextRequest } from 'next/server';
import { experienceService } from '@/services/experience.service';
import { experienceUpdateSchema } from '@/lib/validation/schemas';
import {
  ensureNonEmptyUpdate,
  handleAdminRouteError,
  noStoreJson,
  parseAdminJsonBody,
  parseRouteIdParam,
  requireVerifiedAdminMutation,
} from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireVerifiedAdminMutation(req, { requireJson: true });
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const parsedId = await parseRouteIdParam(params);
    if (!parsedId.ok) {
      return parsedId.response;
    }

    const parsedBody = await parseAdminJsonBody(req);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = experienceUpdateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid experience update payload' },
        400
      );
    }

    const nonEmpty = ensureNonEmptyUpdate(validation.data);
    if (!nonEmpty.ok) {
      return nonEmpty.response;
    }

    const updated = await experienceService.updateExperience(parsedId.id, nonEmpty.data);
    return noStoreJson({ success: true, experience: updated });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[EXPERIENCE PUT API ERROR]',
      'Experience',
      'Database error updating experience'
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireVerifiedAdminMutation(req, { requireJson: false });
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const parsedId = await parseRouteIdParam(params);
    if (!parsedId.ok) {
      return parsedId.response;
    }

    const deleted = await experienceService.deleteExperience(parsedId.id);
    if (!deleted) {
      return noStoreJson({ success: false, error: 'Experience record not found' }, 404);
    }

    return noStoreJson({ success: true, message: 'Experience record deleted' });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[EXPERIENCE DELETE API ERROR]',
      'Experience',
      'Database error deleting experience'
    );
  }
}
