import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/security/guards';
import { messagesService } from '@/services/messages.service';
import { noStoreJson, withNoStore } from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth.authorized) {
    return withNoStore(auth.response);
  }

  try {
    const messages = await messagesService.getAllMessages();
    return noStoreJson({ success: true, messages });
  } catch (err: unknown) {
    console.error('[ADMIN MESSAGES GET API ERROR]', err);
    return noStoreJson({ success: false, error: 'Database error fetching messages' }, 500);
  }
}
