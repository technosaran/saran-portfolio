import { NextRequest } from 'next/server';
import { skillsService } from '@/services/skills.service';
import { skillCreateSchema } from '@/lib/validation/schemas';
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

    const validation = skillCreateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid skill payload' },
        400
      );
    }

    const created = await skillsService.createSkill(validation.data);
    return noStoreJson({ success: true, skill: created });
  } catch (err: unknown) {
    return handleAdminRouteError(err, '[SKILLS POST API ERROR]', 'Skill', 'Database error creating skill');
  }
}
