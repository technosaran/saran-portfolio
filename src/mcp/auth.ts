import crypto from 'crypto';

const MIN_MCP_KEY_LENGTH = 24;

export interface McpAuthResult {
  authorized: boolean;
  status: 200 | 401 | 503;
  error?: string;
}

/**
 * Returns the configured MCP API key when present and sufficiently long.
 */
export function getConfiguredMcpApiKey(): string | null {
  const key = process.env.MCP_API_KEY?.trim();
  if (!key || key.length < MIN_MCP_KEY_LENGTH) {
    return null;
  }
  return key;
}

/**
 * Extracts a bearer or API key token from standard headers or URL query parameters.
 */
export function extractMcpToken(req: Pick<Request, 'headers' | 'url'>): string | null {
  const authHeader = req.headers.get('authorization')?.trim();
  if (authHeader) {
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (match?.[1]) {
      return match[1].trim();
    }
  }

  const headerKey =
    req.headers.get('x-api-key')?.trim() ||
    req.headers.get('x-mcp-api-key')?.trim();
  if (headerKey) {
    return headerKey;
  }

  try {
    const url = new URL(req.url);
    const queryToken =
      url.searchParams.get('token')?.trim() ||
      url.searchParams.get('api_key')?.trim();
    if (queryToken) {
      return queryToken;
    }
  } catch {
    // Ignore malformed URLs and fail closed below
  }

  return null;
}

/**
 * Constant-time SHA-256 comparison so key lengths and prefixes never leak via timing.
 */
export function verifyMcpToken(candidate: string, configuredKey: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const expectedDigest = crypto.createHash('sha256').update(configuredKey, 'utf8').digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

/**
 * Authenticates an incoming HTTP MCP request against `MCP_API_KEY`.
 * Fails closed when `MCP_API_KEY` is missing or shorter than 24 characters.
 */
export function authenticateMcpRequest(req: Pick<Request, 'headers' | 'url'>): McpAuthResult {
  const configuredKey = getConfiguredMcpApiKey();
  if (!configuredKey) {
    return {
      authorized: false,
      status: 503,
      error: 'MCP server is not configured. Set MCP_API_KEY (at least 24 characters) in environment variables.',
    };
  }

  const token = extractMcpToken(req);
  if (!token) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Missing MCP API key. Provide Authorization: Bearer <MCP_API_KEY>.',
    };
  }

  if (!verifyMcpToken(token, configuredKey)) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Invalid MCP API key.',
    };
  }

  return { authorized: true, status: 200 };
}
