'use client';

import { useEffect, useState } from 'react';
import { Bot, Check, Copy, KeyRound, Sparkles } from 'lucide-react';
import {
  ADMIN_CARD_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  ADMIN_SECONDARY_BTN_CLASS,
} from '@/components/admin/AdminUi';

interface McpStatusResponse {
  success?: boolean;
  configured?: boolean;
  endpoint?: string;
  localEndpoint?: string;
}

export function McpConnectCard() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [endpoint, setEndpoint] = useState('https://technosaran.me/api/mcp');
  const [generatedKey, setGeneratedKey] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/mcp-status', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as McpStatusResponse;
      })
      .then((data) => {
        if (!active) return;
        setStatusError(false);
        if (typeof data.configured === 'boolean') {
          setConfigured(data.configured);
        }
        if (data.endpoint) {
          setEndpoint(data.endpoint);
        }
      })
      .catch(() => {
        if (active) {
          setConfigured(null);
          setStatusError(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const tokenPlaceholder = generatedKey || '<YOUR_MCP_API_KEY>';
  const urlWithToken = `${endpoint}?token=${tokenPlaceholder}`;

  const remoteConfig = JSON.stringify(
    {
      mcpServers: {
        'saran-portfolio': {
          type: 'http',
          url: endpoint,
          headers: {
            Authorization: `Bearer ${tokenPlaceholder}`,
          },
        },
      },
    },
    null,
    2
  );

  const stdioConfig = JSON.stringify(
    {
      mcpServers: {
        'saran-portfolio-local': {
          command: 'npm',
          args: ['run', 'mcp', '--silent'],
        },
      },
    },
    null,
    2
  );

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleGenerateKey = () => {
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    setGeneratedKey(hex);
  };

  return (
    <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-emerald-400" />
            <h2 className="text-lg font-semibold text-zinc-100">AI &amp; Muse MCP Access</h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Connect any MCP-compatible AI chat client (Muse, Claude, Cursor, ChatGPT, Antigravity) for full portfolio CRUD via chat.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border ${
            configured === true
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : configured === false
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          {configured === true
            ? 'MCP_API_KEY Active'
            : configured === false
              ? 'Set MCP_API_KEY in Env'
              : statusError
                ? 'Status Unavailable'
                : 'Checking status...'}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">Remote Streamable HTTP Endpoint</div>
            <div className="text-xs font-mono text-zinc-200 truncate">{endpoint}</div>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('endpoint', endpoint)}
            className={ADMIN_SECONDARY_BTN_CLASS}
          >
            {copiedId === 'endpoint' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedId === 'endpoint' ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-zinc-200">
                Generate a Secure <code className="font-mono text-emerald-300">MCP_API_KEY</code>
              </div>
              <div className="text-[11px] text-zinc-400">
                Add this key as <code className="font-mono text-zinc-300">MCP_API_KEY</code> in Vercel &amp;{' '}
                <code className="font-mono text-zinc-300">.env.local</code> (min 24 chars).
              </div>
            </div>
            <button type="button" onClick={handleGenerateKey} className={ADMIN_PRIMARY_BTN_CLASS}>
              <KeyRound className="h-3.5 w-3.5" />
              <span>Generate Key</span>
            </button>
          </div>

          {generatedKey && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
              <code className="text-xs font-mono text-emerald-300 break-all">{generatedKey}</code>
              <button
                type="button"
                onClick={() => handleCopy('gen-key', generatedKey)}
                className={ADMIN_SECONDARY_BTN_CLASS}
              >
                {copiedId === 'gen-key' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copy</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">URL-Only Clients (e.g. Muse single-URL MCP)</span>
          <button
            type="button"
            onClick={() => handleCopy('url-token', urlWithToken)}
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            {copiedId === 'url-token' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedId === 'url-token' ? 'Copied' : 'Copy Auth URL'}</span>
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-[11px] font-mono text-zinc-300">
          {urlWithToken}
        </pre>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-300">Remote HTTP MCP JSON</span>
            <button
              type="button"
              onClick={() => handleCopy('remote-json', remoteConfig)}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              {copiedId === 'remote-json' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'remote-json' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-[11px] font-mono text-zinc-300">
            {remoteConfig}
          </pre>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-300">Local Stdio MCP JSON</span>
            <button
              type="button"
              onClick={() => handleCopy('stdio-json', stdioConfig)}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              {copiedId === 'stdio-json' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'stdio-json' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-[11px] font-mono text-zinc-300">
            {stdioConfig}
          </pre>
        </div>
      </div>
    </div>
  );
}
