import { NextRequest, NextResponse } from 'next/server';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { authenticateMcpRequest } from '@/mcp/auth';
import { createPortfolioMcpServer, MCP_SERVER_INFO } from '@/mcp/server';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MCP_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, x-api-key, x-mcp-api-key, mcp-session-id, mcp-protocol-version, last-event-id',
  'Access-Control-Expose-Headers': 'mcp-session-id',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

function withMcpHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(MCP_CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

function mcpJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: MCP_CORS_HEADERS,
  });
}

async function authorizeOrReject(req: NextRequest): Promise<NextResponse | null> {
  const ip = getClientIp(req);
  const auth = authenticateMcpRequest(req);

  if (!auth.authorized) {
    if (auth.status === 401) {
      const limit = await checkDistributedRateLimit({
        key: `mcp-auth-fail:${ip}`,
        max: 20,
        windowMs: 15 * 60 * 1000,
      });
      if (!limit.success) {
        return mcpJson(
          {
            jsonrpc: '2.0',
            error: { code: -32000, message: 'Too many failed authentication attempts. Retry later.' },
            id: null,
          },
          429
        );
      }
    }

    return mcpJson(
      {
        jsonrpc: '2.0',
        error: { code: -32000, message: auth.error || 'Unauthorized' },
        id: null,
      },
      auth.status
    );
  }

  return null;
}

async function normalizePostRequest(req: NextRequest): Promise<Request> {
  const accept = req.headers.get('accept') || '';
  if (accept.includes('application/json') && accept.includes('text/event-stream')) {
    return req;
  }

  const headers = new Headers(req.headers);
  headers.set('accept', 'application/json, text/event-stream');
  const body = await req.arrayBuffer();

  return new Request(req.url, {
    method: req.method,
    headers,
    body,
  });
}

async function handleStatelessMcp(req: Request, closeAfterResponse: boolean): Promise<Response> {
  const server = createPortfolioMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    const response = await transport.handleRequest(req);
    return withMcpHeaders(response);
  } catch (err) {
    console.error('[MCP HTTP TRANSPORT ERROR]', err);
    return mcpJson(
      {
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal MCP server error' },
        id: null,
      },
      500
    );
  } finally {
    if (closeAfterResponse) {
      await server.close().catch(() => undefined);
    }
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: MCP_CORS_HEADERS,
  });
}

export async function GET(req: NextRequest) {
  const rejected = await authorizeOrReject(req);
  if (rejected) {
    return rejected;
  }

  const accept = req.headers.get('accept') || '';
  if (!accept.includes('text/event-stream')) {
    return mcpJson({
      ok: true,
      name: MCP_SERVER_INFO.name,
      version: MCP_SERVER_INFO.version,
      transport: 'streamable-http',
      endpoint: '/api/mcp',
    });
  }

  return handleStatelessMcp(req, false);
}

export async function POST(req: NextRequest) {
  const rejected = await authorizeOrReject(req);
  if (rejected) {
    return rejected;
  }

  const normalizedReq = await normalizePostRequest(req);
  return handleStatelessMcp(normalizedReq, true);
}

export async function DELETE(req: NextRequest) {
  const rejected = await authorizeOrReject(req);
  if (rejected) {
    return rejected;
  }

  return handleStatelessMcp(req, true);
}
