import { NextRequest } from 'next/server';
import { skillsService } from '@/services/skills.service';
import { skillUpdateSchema } from '@/lib/validation/schemas';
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

    const validation = skillUpdateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid skill update payload' },
        400
      );
    }

    const nonEmpty = ensureNonEmptyUpdate(validation.data);
    if (!nonEmpty.ok) {
      return nonEmpty.response;
    }

    const updated = await skillsService.updateSkill(parsedId.id, nonEmpty.data);
    return noStoreJson({ success: true, skill: updated });
  } catch (err: unknown) {
    return handleAdminRouteError(err, '[SKILLS PUT API ERROR]', 'Skill', 'Database error updating skill');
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

    const deleted = await skillsService.deleteSkill(parsedId.id);
    if (!deleted) {
      return noStoreJson({ success: false, error: 'Skill not found' }, 404);
    }

    return noStoreJson({ success: true, message: 'Skill deleted' });
  } catch (err: unknown) {
    return handleAdminRouteError(err, '[SKILLS DELETE API ERROR]', 'Skill', 'Database error deleting skill');
  }
}
