import { NextRequest } from 'next/server';
import { certificatesService } from '@/services/certificates.service';
import { certificateCreateSchema } from '@/lib/validation/schemas';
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

    const validation = certificateCreateSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return noStoreJson(
        { success: false, error: validation.error.issues[0]?.message || 'Invalid certificate payload' },
        400
      );
    }

    const created = await certificatesService.createCertificate(validation.data);
    return noStoreJson({ success: true, certificate: created });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[CERTIFICATES POST API ERROR]',
      'Certificate',
      'Database error creating certificate'
    );
  }
}
