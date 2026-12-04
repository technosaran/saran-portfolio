import { NextRequest } from 'next/server';
import { certificatesService } from '@/services/certificates.service';
import { certificateUpdateSchema } from '@/lib/validation/schemas';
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

    const validation = certificateUpdateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid certificate update payload' },
        400
      );
    }

    const nonEmpty = ensureNonEmptyUpdate(validation.data);
    if (!nonEmpty.ok) {
      return nonEmpty.response;
    }

    const updated = await certificatesService.updateCertificate(parsedId.id, nonEmpty.data);
    return noStoreJson({ success: true, certificate: updated });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[CERTIFICATES PUT API ERROR]',
      'Certificate',
      'Database error updating certificate'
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

    const deleted = await certificatesService.deleteCertificate(parsedId.id);
    if (!deleted) {
      return noStoreJson({ success: false, error: 'Certificate not found' }, 404);
    }

    return noStoreJson({ success: true, message: 'Certificate deleted' });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[CERTIFICATES DELETE API ERROR]',
      'Certificate',
      'Database error deleting certificate'
    );
  }
}
