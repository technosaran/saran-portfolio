import fs from 'fs';
import path from 'path';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createPortfolioMcpServer, MCP_SERVER_INFO } from './server';

/**
 * Loads `.env.local` and `.env` when running standalone via stdio without polluting stdout.
 */
function loadLocalEnvFiles(): void {
  const cwd = process.cwd();
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.join(cwd, filename);
    if (!fs.existsSync(filePath)) continue;

    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex <= 0) continue;

      const key = line.slice(0, eqIndex).trim();
      if (!key || process.env[key] !== undefined) continue;

      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

async function main(): Promise<void> {
  loadLocalEnvFiles();

  const server = createPortfolioMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`[${MCP_SERVER_INFO.name}] Stdio MCP server v${MCP_SERVER_INFO.version} ready`);

  const shutdown = async () => {
    await server.close().catch(() => undefined);
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[MCP STDIO FATAL]', err);
  process.exit(1);
});
