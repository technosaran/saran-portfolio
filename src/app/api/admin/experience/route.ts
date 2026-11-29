import { NextRequest } from 'next/server';
import { experienceService } from '@/services/experience.service';
import { experienceCreateSchema } from '@/lib/validation/schemas';
import {
  handleAdminRouteError,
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

    const validation = experienceCreateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid experience payload' },
        400
      );
    }

    const created = await experienceService.createExperience(validation.data);
    return noStoreJson({ success: true, experience: created });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[EXPERIENCE POST API ERROR]',
      'Experience',
      'Database error creating experience'
    );
  }
}
