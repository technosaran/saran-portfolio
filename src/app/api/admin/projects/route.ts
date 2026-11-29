import { NextRequest } from 'next/server';
import { projectsService } from '@/services/projects.service';
import { projectCreateSchema } from '@/lib/validation/schemas';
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

    const validation = projectCreateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid project payload' },
        400
      );
    }

    const created = await projectsService.createProject(validation.data);
    return noStoreJson({ success: true, project: created });
  } catch (err: unknown) {
    return handleAdminRouteError(err, '[PROJECTS POST API ERROR]', 'Project', 'Database error creating project');
  }
}
