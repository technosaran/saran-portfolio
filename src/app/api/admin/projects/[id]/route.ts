import { NextRequest } from 'next/server';
import { projectsService } from '@/services/projects.service';
import { projectUpdateSchema } from '@/lib/validation/schemas';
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

    const validation = projectUpdateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid update payload' },
        400
      );
    }

    const nonEmpty = ensureNonEmptyUpdate(validation.data);
    if (!nonEmpty.ok) {
      return nonEmpty.response;
    }

    const updated = await projectsService.updateProject(parsedId.id, nonEmpty.data);
    return noStoreJson({ success: true, project: updated });
  } catch (err: unknown) {
    return handleAdminRouteError(err, '[PROJECTS PUT API ERROR]', 'Project', 'Database error updating project');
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

    const deleted = await projectsService.deleteProject(parsedId.id);
    if (!deleted) {
      return noStoreJson({ success: false, error: 'Project not found' }, 404);
    }

    return noStoreJson({ success: true, message: 'Project deleted' });
  } catch (err: unknown) {
    return handleAdminRouteError(err, '[PROJECTS DELETE API ERROR]', 'Project', 'Database error deleting project');
  }
}
