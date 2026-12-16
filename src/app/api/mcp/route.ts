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

const MAX_MCP_POST_BYTES = 1_048_576;

async function readRequestBytesBounded(req: NextRequest, maxBytes: number): Promise<Uint8Array | null> {
  const declared = Number.parseInt(req.headers.get('content-length') || '', 10);
  if (Number.isFinite(declared) && declared > maxBytes) {
    return null;
  }

  if (!req.body) {
    const buf = new Uint8Array(await req.arrayBuffer());
    return buf.byteLength <= maxBytes ? buf : null;
  }

  const reader = req.body.getReader();
  const chunks: Buffer[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(Buffer.from(value.buffer, value.byteOffset, value.byteLength));
    }
  }

  return Buffer.concat(chunks, total);
}

async function normalizePostRequest(
  req: NextRequest
): Promise<{ ok: true; request: Request } | { ok: false; response: NextResponse }> {
  const declared = Number.parseInt(req.headers.get('content-length') || '', 10);
  if (Number.isFinite(declared) && declared > MAX_MCP_POST_BYTES) {
    return {
      ok: false,
      response: mcpJson(
        {
          jsonrpc: '2.0',
          error: { code: -32000, message: 'MCP request payload too large' },
          id: null,
        },
        413
      ),
    };
  }

  const accept = req.headers.get('accept') || '';
  const body = await readRequestBytesBounded(req, MAX_MCP_POST_BYTES);
  if (body === null) {
    return {
      ok: false,
      response: mcpJson(
        {
          jsonrpc: '2.0',
          error: { code: -32000, message: 'MCP request payload too large' },
          id: null,
        },
        413
      ),
    };
  }

  const headers = new Headers(req.headers);
  if (!accept.includes('application/json') || !accept.includes('text/event-stream')) {
    headers.set('accept', 'application/json, text/event-stream');
  }

  return {
    ok: true,
    request: new Request(req.url, {
      method: req.method,
      headers,
      body: Buffer.from(body),
    }),
  };
}

async function handleStatelessMcp(req: Request, closeAfterResponse: boolean): Promise<Response> {
  const server = createPortfolioMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    maxRequestBodySize: MAX_MCP_POST_BYTES,
  });

  const closeOnAbort = () => {
    void server.close().catch(() => undefined);
  };

  if (!closeAfterResponse && req.signal) {
    if (req.signal.aborted) {
      closeOnAbort();
    } else {
      req.signal.addEventListener('abort', closeOnAbort, { once: true });
    }
  }

  try {
    await server.connect(transport);
    const response = await transport.handleRequest(req);
    const isSseResponse =
      response.headers.get('content-type')?.toLowerCase().includes('text/event-stream') ?? false;
    if (!closeAfterResponse && !isSseResponse) {
      req.signal?.removeEventListener('abort', closeOnAbort);
      await server.close().catch(() => undefined);
    }
    return withMcpHeaders(response);
  } catch (err) {
    console.error('[MCP HTTP TRANSPORT ERROR]', err);
    if (!closeAfterResponse) {
      req.signal?.removeEventListener('abort', closeOnAbort);
      await server.close().catch(() => undefined);
    }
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

  const normalized = await normalizePostRequest(req);
  if (!normalized.ok) {
    return normalized.response;
  }
  return handleStatelessMcp(normalized.request, true);
}

export async function DELETE(req: NextRequest) {
  const rejected = await authorizeOrReject(req);
  if (rejected) {
    return rejected;
  }

  return handleStatelessMcp(req, true);
}
