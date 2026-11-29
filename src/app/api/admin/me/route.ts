import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/security/guards';
import { noStoreJson, withNoStore } from '@/lib/security/admin-http';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth.authorized) {
    return withNoStore(auth.response);
  }

  return noStoreJson({ authenticated: true, email: auth.email });
}
