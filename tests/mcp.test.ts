import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockServices = vi.hoisted(() => ({
  requireAdminAuth: vi.fn(),
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
  getAllProjects: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
  getAllSkills: vi.fn(),
  createSkill: vi.fn(),
  updateSkill: vi.fn(),
  deleteSkill: vi.fn(),
  getAllExperience: vi.fn(),
  createExperience: vi.fn(),
  updateExperience: vi.fn(),
  deleteExperience: vi.fn(),
  getAllCertificates: vi.fn(),
  createCertificate: vi.fn(),
  updateCertificate: vi.fn(),
  deleteCertificate: vi.fn(),
  getAllMessages: vi.fn(),
  createMessage: vi.fn(),
  deleteMessage: vi.fn(),
}));

vi.mock('@/lib/security/guards', () => ({
  requireAdminAuth: mockServices.requireAdminAuth,
}));

vi.mock('@/services/profile.service', () => ({
  profileService: {
    getProfile: mockServices.getProfile,
    updateProfile: mockServices.updateProfile,
  },
}));

vi.mock('@/services/projects.service', () => ({
  projectsService: {
    getAllProjects: mockServices.getAllProjects,
    createProject: mockServices.createProject,
    updateProject: mockServices.updateProject,
    deleteProject: mockServices.deleteProject,
  },
}));

vi.mock('@/services/skills.service', () => ({
  skillsService: {
    getAllSkills: mockServices.getAllSkills,
    createSkill: mockServices.createSkill,
    updateSkill: mockServices.updateSkill,
    deleteSkill: mockServices.deleteSkill,
  },
}));

vi.mock('@/services/experience.service', () => ({
  experienceService: {
    getAllExperience: mockServices.getAllExperience,
    createExperience: mockServices.createExperience,
    updateExperience: mockServices.updateExperience,
    deleteExperience: mockServices.deleteExperience,
  },
}));

vi.mock('@/services/certificates.service', () => ({
  certificatesService: {
    getAllCertificates: mockServices.getAllCertificates,
    createCertificate: mockServices.createCertificate,
    updateCertificate: mockServices.updateCertificate,
    deleteCertificate: mockServices.deleteCertificate,
  },
}));

vi.mock('@/services/messages.service', () => ({
  messagesService: {
    getAllMessages: mockServices.getAllMessages,
    createMessage: mockServices.createMessage,
    deleteMessage: mockServices.deleteMessage,
  },
}));

import { authenticateMcpRequest } from '../src/mcp/auth';
import { clearRateLimitsForTest } from '../src/lib/security/rate-limit';
import { GET as mcpGet, POST as mcpPost, OPTIONS as mcpOptions } from '../src/app/api/mcp/route';
import { GET as getAdminMcpStatus } from '../src/app/api/admin/mcp-status/route';

const TEST_MCP_KEY = 'mcp_test_key_0123456789abcdef0123456789abcdef';

function makeMcpPost(body: unknown, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest('https://technosaran.me/api/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      authorization: `Bearer ${TEST_MCP_KEY}`,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe('Portfolio MCP Server & HTTP Transport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearRateLimitsForTest();
    vi.stubEnv('MCP_API_KEY', TEST_MCP_KEY);
    mockServices.requireAdminAuth.mockResolvedValue({
      authorized: true,
      email: 'iamsaran.ai@gmail.com',
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('MCP Key Authentication', () => {
    it('fails closed with 503 when MCP_API_KEY is missing or too short', () => {
      vi.stubEnv('MCP_API_KEY', '');
      const missingRes = authenticateMcpRequest(new NextRequest('https://technosaran.me/api/mcp'));
      expect(missingRes.authorized).toBe(false);
      expect(missingRes.status).toBe(503);

      vi.stubEnv('MCP_API_KEY', 'short-key');
      const shortRes = authenticateMcpRequest(new NextRequest('https://technosaran.me/api/mcp'));
      expect(shortRes.authorized).toBe(false);
      expect(shortRes.status).toBe(503);
    });

    it('accepts Bearer header, x-api-key header, and ?token query fallback', () => {
      expect(
        authenticateMcpRequest(
          new NextRequest('https://technosaran.me/api/mcp', {
            headers: { authorization: `Bearer ${TEST_MCP_KEY}` },
          })
        ).authorized
      ).toBe(true);

      expect(
        authenticateMcpRequest(
          new NextRequest('https://technosaran.me/api/mcp', {
            headers: { 'x-api-key': TEST_MCP_KEY },
          })
        ).authorized
      ).toBe(true);

      expect(
        authenticateMcpRequest(
          new NextRequest(`https://technosaran.me/api/mcp?token=${TEST_MCP_KEY}`)
        ).authorized
      ).toBe(true);

      const wrong = authenticateMcpRequest(
        new NextRequest('https://technosaran.me/api/mcp', {
          headers: { authorization: 'Bearer wrong-token' },
        })
      );
      expect(wrong.authorized).toBe(false);
      expect(wrong.status).toBe(401);
    });

    it('rate limits repeated invalid MCP auth attempts', async () => {
      for (let i = 0; i < 20; i++) {
        const res = await mcpGet(
          new NextRequest('https://technosaran.me/api/mcp', {
            headers: { 'x-real-ip': '198.51.100.7', authorization: 'Bearer wrong' },
          })
        );
        expect(res.status).toBe(401);
      }

      const throttled = await mcpGet(
        new NextRequest('https://technosaran.me/api/mcp', {
          headers: { 'x-real-ip': '198.51.100.7', authorization: 'Bearer wrong' },
        })
      );
      expect(throttled.status).toBe(429);
    });
  });

  describe('Streamable HTTP /api/mcp Endpoints', () => {
    it('supports OPTIONS CORS preflight and authenticated GET discovery', async () => {
      const optRes = await mcpOptions();
      expect(optRes.status).toBe(204);
      expect(optRes.headers.get('Access-Control-Allow-Origin')).toBe('*');

      const unauthGet = await mcpGet(new NextRequest('https://technosaran.me/api/mcp'));
      expect(unauthGet.status).toBe(401);

      const authGet = await mcpGet(
        new NextRequest('https://technosaran.me/api/mcp', {
          headers: { authorization: `Bearer ${TEST_MCP_KEY}` },
        })
      );
      expect(authGet.status).toBe(200);
      expect(authGet.headers.get('Cache-Control')).toBe('no-store');
      expect(authGet.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(await authGet.json()).toMatchObject({
        ok: true,
        name: 'saran-portfolio-mcp',
        transport: 'streamable-http',
      });
    });

    it('initializes and lists all portfolio CRUD & batch tools via JSON-RPC POST', async () => {
      const initRes = await mcpPost(
        makeMcpPost(
          {
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: {
              protocolVersion: '2025-03-26',
              capabilities: {},
              clientInfo: { name: 'muse-test-client', version: '1.0.0' },
            },
          },
          { accept: 'application/json' }
        )
      );
      expect(initRes.status).toBe(200);
      const initJson = await initRes.json();
      expect(initJson.result.serverInfo.name).toBe('saran-portfolio-mcp');

      const listRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/list',
          params: {},
        })
      );
      expect(listRes.status).toBe(200);
      const listJson = await listRes.json();
      const toolNames = (listJson.result.tools as Array<{ name: string }>).map((t) => t.name);
      expect(toolNames).toEqual(
        expect.arrayContaining([
          'get_portfolio_overview',
          'get_profile',
          'update_profile',
          'list_projects',
          'add_project',
          'update_project',
          'delete_project',
          'list_skills',
          'add_skill',
          'add_skills_bulk',
          'update_skill',
          'delete_skill',
          'list_experience',
          'add_experience',
          'update_experience',
          'delete_experience',
          'list_certificates',
          'add_certificate',
          'update_certificate',
          'delete_certificate',
          'list_messages',
          'add_message',
          'delete_message',
          'sync_portfolio_batch',
        ])
      );
    });

    it('executes add_project, add_experience (auto intern_id), add_skills_bulk, and delete_project', async () => {
      mockServices.createProject.mockResolvedValueOnce({
        id: 42,
        title: 'Muse AI Sync',
        description: 'MCP-powered portfolio sync',
        tech_stack: ['Next.js', 'MCP'],
        github_url: 'https://github.com/technosaran/muse-sync',
        live_url: null,
        highlights: ['One-click chat sync'],
      });

      const addProjectRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 10,
          method: 'tools/call',
          params: {
            name: 'add_project',
            arguments: {
              title: 'Muse AI Sync',
              description: 'MCP-powered portfolio sync',
              tech_stack: ['Next.js', 'MCP'],
              github_url: 'https://github.com/technosaran/muse-sync',
              highlights: ['One-click chat sync'],
            },
          },
        })
      );
      expect(addProjectRes.status).toBe(200);
      const addProjectPayload = await addProjectRes.json();
      expect(addProjectPayload.result.isError).toBeFalsy();
      expect(mockServices.createProject).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Muse AI Sync',
          tech_stack: ['Next.js', 'MCP'],
        })
      );

      mockServices.createExperience.mockResolvedValueOnce({
        id: 7,
        intern_id: 'acme-labs-ai-intern-2026',
        role: 'AI Intern',
        company: 'Acme Labs',
        period: '2026',
        location: 'Remote',
        description: ['Built MCP agents'],
      });

      const addExpRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 11,
          method: 'tools/call',
          params: {
            name: 'add_experience',
            arguments: {
              role: 'AI Intern',
              company: 'Acme Labs',
              period: '2026',
              location: 'Remote',
              description: ['Built MCP agents'],
            },
          },
        })
      );
      const addExpPayload = await addExpRes.json();
      expect(addExpPayload.result.isError).toBeFalsy();
      expect(mockServices.createExperience).toHaveBeenCalledWith(
        expect.objectContaining({
          intern_id: 'acme-labs-ai-intern-2026',
          company: 'Acme Labs',
        })
      );

      mockServices.createSkill
        .mockResolvedValueOnce({ id: 1, name: 'Docker', category: 'AI/ML & Cloud', level: 'Proficient' })
        .mockResolvedValueOnce({ id: 2, name: 'Redis', category: 'Databases & Developer Tools', level: 'Advanced' });

      const bulkSkillsRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 12,
          method: 'tools/call',
          params: {
            name: 'add_skills_bulk',
            arguments: {
              skills: [
                { name: 'Docker', category: 'AI/ML & Cloud' },
                { name: 'Redis', category: 'Databases & Developer Tools', level: 'Advanced' },
              ],
            },
          },
        })
      );
      const bulkJson = JSON.parse((await bulkSkillsRes.json()).result.content[0].text);
      expect(bulkJson.addedCount).toBe(2);
      expect(bulkJson.errorCount).toBe(0);

      mockServices.deleteProject.mockResolvedValueOnce(false);
      const missingDeleteRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 13,
          method: 'tools/call',
          params: {
            name: 'delete_project',
            arguments: { id: 999 },
          },
        })
      );
      const missingDeleteJson = await missingDeleteRes.json();
      expect(missingDeleteJson.result.isError).toBe(true);
    });

    it('supports one-click sync_portfolio_batch across multiple sections', async () => {
      mockServices.updateProfile.mockResolvedValueOnce({ id: 1, headline: 'Updated via Muse' });
      mockServices.createSkill.mockResolvedValueOnce({ id: 10, name: 'MCP', category: 'AI/ML & Cloud', level: 'Advanced' });
      mockServices.createCertificate.mockResolvedValueOnce({
        id: 5,
        title: 'AWS Cloud Practitioner',
        provider: 'AWS',
        credential_id: 'AWS-1',
        issue_date: '2026',
        url: null,
      });

      const batchRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 20,
          method: 'tools/call',
          params: {
            name: 'sync_portfolio_batch',
            arguments: {
              profile: { headline: 'Updated via Muse' },
              skills: [{ name: 'MCP', category: 'AI/ML & Cloud', level: 'Advanced' }],
              certificates: [{ title: 'AWS Cloud Practitioner', provider: 'AWS', credential_id: 'AWS-1', issue_date: '2026' }],
            },
          },
        })
      );

      const batchPayload = await batchRes.json();
      expect(batchPayload.result.isError).toBeFalsy();
      const summary = JSON.parse(batchPayload.result.content[0].text);
      expect(summary.success).toBe(true);
      expect(summary.skills.added).toHaveLength(1);
      expect(summary.certificates.added).toHaveLength(1);
    });

    it('sanitizes HTML tags in add_message and rejects empty-only partial updates', async () => {
      mockServices.createMessage.mockResolvedValueOnce({
        id: 99,
        name: 'Alice',
        email: null,
        message: 'Hello alert(1) world',
      });

      const msgRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 21,
          method: 'tools/call',
          params: {
            name: 'add_message',
            arguments: {
              name: '<b>Alice</b>',
              message: 'Hello <script>alert(1)</script> world',
            },
          },
        })
      );
      const msgJson = await msgRes.json();
      expect(msgJson.result.isError).toBeFalsy();
      expect(mockServices.createMessage).toHaveBeenCalledWith({
        name: 'Alice',
        email: null,
        message: 'Hello alert(1) world',
      });

      const emptyUpdateRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 22,
          method: 'tools/call',
          params: {
            name: 'update_project',
            arguments: { id: 1 },
          },
        })
      );
      const emptyUpdateJson = await emptyUpdateRes.json();
      expect(emptyUpdateJson.result.isError).toBe(true);
      expect(mockServices.updateProject).not.toHaveBeenCalled();
    });

    it('sanitizes Drizzle-wrapped unique errors, formats topic on add_message, rejects empty batch sync, and enforces 1MB limit', async () => {
      mockServices.updateSkill.mockRejectedValueOnce(
        Object.assign(new Error('Failed query: update "skills" set "name" = $1'), {
          cause: { code: '23505' },
        })
      );
      const conflictRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 23,
          method: 'tools/call',
          params: {
            name: 'update_skill',
            arguments: { id: 1, name: 'Python' },
          },
        })
      );
      const conflictJson = await conflictRes.json();
      expect(conflictJson.result.isError).toBe(true);
      expect(JSON.parse(conflictJson.result.content[0].text)).toEqual({
        success: false,
        error: 'A record with this unique value already exists.',
      });

      const emptyBatchRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 24,
          method: 'tools/call',
          params: {
            name: 'sync_portfolio_batch',
            arguments: {},
          },
        })
      );
      const emptyBatchJson = await emptyBatchRes.json();
      expect(emptyBatchJson.result.isError).toBe(true);

      mockServices.createMessage.mockResolvedValueOnce({
        id: 100,
        name: 'Alice',
        email: null,
        message: '[Internship] Hello world',
      });
      const topicMsgRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 25,
          method: 'tools/call',
          params: {
            name: 'add_message',
            arguments: {
              name: 'Alice',
              topic: '<b>Internship</b>',
              message: 'Hello world',
            },
          },
        })
      );
      const topicMsgJson = await topicMsgRes.json();
      expect(topicMsgJson.result.isError).toBeFalsy();
      expect(mockServices.createMessage).toHaveBeenCalledWith({
        name: 'Alice',
        email: null,
        message: '[Internship] Hello world',
      });

      const oversizedRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 26,
          method: 'tools/list',
          params: { padding: 'x'.repeat(1_050_000) },
        })
      );
      expect(oversizedRes.status).toBe(413);

      // Dual Accept header + chunked ReadableStream without Content-Length must still enforce 1MB cap
      const oversizedStream = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(JSON.stringify({
            jsonrpc: '2.0',
            id: 27,
            method: 'tools/list',
            params: { padding: 'y'.repeat(1_050_000) },
          })));
          controller.close();
        },
      });
      const dualAcceptOversizedRes = await mcpPost(
        new NextRequest('https://technosaran.me/api/mcp', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            accept: 'application/json, text/event-stream',
            authorization: `Bearer ${TEST_MCP_KEY}`,
          },
          body: oversizedStream,
          duplex: 'half',
        } as unknown as ConstructorParameters<typeof NextRequest>[1])
      );
      expect(dualAcceptOversizedRes.status).toBe(413);

      // portfolio://summary resource must sanitize DB errors without leaking credentials
      mockServices.getProfile.mockRejectedValueOnce(
        new Error('postgres://admin:supersecret@neon.tech/db connection failed')
      );
      const resourceRes = await mcpPost(
        makeMcpPost({
          jsonrpc: '2.0',
          id: 28,
          method: 'resources/read',
          params: { uri: 'portfolio://summary' },
        })
      );
      expect(resourceRes.status).toBe(200);
      const resourceText = await resourceRes.text();
      expect(resourceText).not.toContain('supersecret');
      expect(resourceText).toContain('Failed to load portfolio summary');
    });
  });

  describe('Admin MCP Status Endpoint', () => {
    it('reports configured boolean without exposing MCP_API_KEY', async () => {
      const res = await getAdminMcpStatus(new NextRequest('https://technosaran.me/api/admin/mcp-status'));
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).not.toContain(TEST_MCP_KEY);
      expect(JSON.parse(text)).toMatchObject({
        success: true,
        configured: true,
      });
    });
  });
});
