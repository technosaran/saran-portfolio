import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/security/guards';
import { noStoreJson, withNoStore } from '@/lib/security/admin-http';
import { getConfiguredMcpApiKey } from '@/mcp/auth';
import { getSiteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdminAuth(req);
  if (!auth.authorized) {
    return withNoStore(auth.response);
  }

  const key = getConfiguredMcpApiKey();
  const siteUrl = getSiteUrl();

  return noStoreJson({
    success: true,
    configured: Boolean(key),
    endpoint: `${siteUrl}/api/mcp`,
    localEndpoint: 'http://localhost:3000/api/mcp',
  });
}
