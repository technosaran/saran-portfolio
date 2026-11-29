import { NextRequest } from 'next/server';
import { messagesService } from '@/services/messages.service';
import {
  handleAdminRouteError,
  noStoreJson,
  parseRouteIdParam,
  requireVerifiedAdminMutation,
} from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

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

    const deleted = await messagesService.deleteMessage(parsedId.id);
    if (!deleted) {
      return noStoreJson({ success: false, error: 'Message not found' }, 404);
    }

    return noStoreJson({ success: true, message: 'Message deleted' });
  } catch (err: unknown) {
    return handleAdminRouteError(
      err,
      '[MESSAGES DELETE API ERROR]',
      'Message',
      'Database error deleting message'
    );
  }
}
