import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockServices = vi.hoisted(() => ({
  requireAdminAuth: vi.fn(),
  authenticate: vi.fn(),
  verifyCurrentPassword: vi.fn(),
  changePassword: vi.fn(),
  logout: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
  updateProfile: vi.fn(),
  fetchGitHubData: vi.fn(),
  fetchLeetCodeData: vi.fn(),
  getProfile: vi.fn(),
  getAllProjects: vi.fn(),
  getAllSkills: vi.fn(),
  getAllExperience: vi.fn(),
  getAllCertificates: vi.fn(),
}));

vi.mock('@/lib/security/guards', () => ({
  requireAdminAuth: mockServices.requireAdminAuth,
}));

vi.mock('@/services/auth.service', () => ({
  authService: {
    authenticate: mockServices.authenticate,
    verifyCurrentPassword: mockServices.verifyCurrentPassword,
    changePassword: mockServices.changePassword,
    logout: mockServices.logout,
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

vi.mock('@/services/profile.service', () => ({
  profileService: {
    getProfile: mockServices.getProfile,
    updateProfile: mockServices.updateProfile,
  },
}));

vi.mock('@/services/skills.service', () => ({
  skillsService: {
    getAllSkills: mockServices.getAllSkills,
  },
}));

vi.mock('@/services/experience.service', () => ({
  experienceService: {
    getAllExperience: mockServices.getAllExperience,
  },
}));

vi.mock('@/services/certificates.service', () => ({
  certificatesService: {
    getAllCertificates: mockServices.getAllCertificates,
  },
}));

vi.mock('@/services/github.service', () => ({
  fetchGitHubData: mockServices.fetchGitHubData,
}));

vi.mock('@/services/leetcode.service', () => ({
  LEETCODE_USERNAME: 'techno_saran',
  fetchLeetCodeData: mockServices.fetchLeetCodeData,
}));

import { AUTH_CONFIG } from '../src/lib/security/auth-config';
import { signSessionToken } from '../src/lib/auth/token';
import { clearRateLimitsForTest } from '../src/lib/security/rate-limit';
import { generateContributionSvg } from '../src/lib/github-svg';
import { portfolioEvents, notifyDataChanged } from '../src/lib/realtime/events';
import { proxy } from '../src/proxy';
import { GET as getGithubChart } from '../src/app/api/github-chart/route';
import { GET as getLeetcodeChart } from '../src/app/api/leetcode-chart/route';
import { GET as getGithubActivity } from '../src/app/api/activity/github/route';
import { GET as getLeetcodeActivity } from '../src/app/api/activity/leetcode/route';
import { GET as getPortfolioData } from '../src/app/api/portfolio/data/route';
import { GET as getPortfolioStream } from '../src/app/api/portfolio/stream/route';
import { POST as postAdminLogin } from '../src/app/api/admin/login/route';
import { POST as postAdminLogout } from '../src/app/api/admin/logout/route';
import { POST as postChangePassword } from '../src/app/api/admin/change-password/route';
import { POST as postAdminProject } from '../src/app/api/admin/projects/route';
import { PUT as putAdminProject, DELETE as deleteAdminProject } from '../src/app/api/admin/projects/[id]/route';
import { PUT as putAdminProfile } from '../src/app/api/admin/profile/route';

const VALID_TEST_SECRET = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';

describe('API, Proxy & SVG Security Hardening', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    clearRateLimitsForTest();
    vi.stubEnv('ADMIN_JWT_SECRET', VALID_TEST_SECRET);
    mockServices.requireAdminAuth.mockResolvedValue({
      authorized: true,
      email: AUTH_CONFIG.ADMIN_EMAIL,
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
    portfolioEvents.removeAllListeners('portfolio_update');
  });

  describe('SVG Endpoints & XSS / Proxy Hardening', () => {
    it('escapes XML special characters in generateContributionSvg', () => {
      const svg = generateContributionSvg('<script>alert(1)</script>', 3, [
        { date: '2026-11-11"><script>alert(1)</script>', count: 3, level: 2 },
      ]);
      expect(svg).not.toContain('<script>');
      expect(svg).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    });

    it('returns strict SVG CSP header and sanitized output from /api/github-chart without calling ghchart.rshah.org', async () => {
      const fetchMock = vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            total: { lastYear: 12 },
            contributions: [{ date: '2026-11-11"><script>alert(1)</script>', count: 5, level: 3 }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
      global.fetch = fetchMock as unknown as typeof fetch;

      const req = new NextRequest('https://technosaran.me/api/github-chart', {
        headers: { 'x-real-ip': '203.0.113.10' },
      });
      const res = await getGithubChart(req);
      const body = await res.text();

      expect(res.status).toBe(200);
      expect(res.headers.get('Content-Type')).toBe('image/svg+xml');
      expect(res.headers.get('Content-Security-Policy')).toBe(
        "default-src 'none'; style-src 'unsafe-inline'; sandbox"
      );
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(body).not.toContain('<script>');
      expect(body).toContain('&lt;script&gt;');

      // When primary fails, must NOT fall back to ghchart.rshah.org
      fetchMock.mockRejectedValueOnce(new Error('Upstream timeout'));
      const fallbackRes = await getGithubChart(
        new NextRequest('https://technosaran.me/api/github-chart', {
          headers: { 'x-real-ip': '203.0.113.11' },
        })
      );
      expect(fallbackRes.status).toBe(200);
      expect(fallbackRes.headers.get('Content-Security-Policy')).toBe(
        "default-src 'none'; style-src 'unsafe-inline'; sandbox"
      );
      expect(fetchMock).toHaveBeenCalledTimes(2);
      for (const call of fetchMock.mock.calls) {
        expect(String(call[0])).not.toContain('ghchart.rshah.org');
      }
    });

    it('locks /api/leetcode-chart username to techno_saran and applies strict SVG CSP', async () => {
      const fetchMock = vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: {
              matchedUser: {
                userCalendar: {
                  submissionCalendar: JSON.stringify({ '1796256000': 3 }),
                },
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
      global.fetch = fetchMock as unknown as typeof fetch;

      const req = new NextRequest('https://technosaran.me/api/leetcode-chart?username=arbitrary_target', {
        headers: { 'x-real-ip': '203.0.113.12' },
      });
      const res = await getLeetcodeChart(req);

      expect(res.status).toBe(200);
      expect(res.headers.get('Content-Security-Policy')).toBe(
        "default-src 'none'; style-src 'unsafe-inline'; sandbox"
      );
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');

      const fetchCallBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
      expect(fetchCallBody.variables).toEqual({ username: 'techno_saran' });
    });
  });

  describe('src/proxy.ts Protection & Headers', () => {
    it('redirects unauthenticated /admin requests to /admin/login with noindex header', () => {
      const req = new NextRequest('https://technosaran.me/admin');
      const res = proxy(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('https://technosaran.me/admin/login');
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    });

    it('allows /admin/login without cookie and allows /admin with valid HMAC token', () => {
      const loginRes = proxy(new NextRequest('https://technosaran.me/admin/login'));
      expect(loginRes.status).toBe(200);
      expect(loginRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(loginRes.headers.get('Cache-Control')).toBe('no-store');

      const token = signSessionToken();
      const authedRes = proxy(
        new NextRequest('https://technosaran.me/admin', {
          headers: { cookie: `${AUTH_CONFIG.COOKIE_NAME}=${token}` },
        })
      );
      expect(authedRes.status).toBe(200);
      expect(authedRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    });

    it('rejects unauthenticated or tampered /api/admin/* requests with 401 while allowing /api/admin/login', async () => {
      const unauthApi = proxy(new NextRequest('https://technosaran.me/api/admin/data'));
      expect(unauthApi.status).toBe(401);
      expect(unauthApi.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(await unauthApi.json()).toEqual({ success: false, error: 'Unauthorized' });

      const tamperedApi = proxy(
        new NextRequest('https://technosaran.me/api/admin/projects', {
          method: 'POST',
          headers: { cookie: `${AUTH_CONFIG.COOKIE_NAME}=${'a'.repeat(64)}.${'0'.repeat(64)}` },
        })
      );
      expect(tamperedApi.status).toBe(401);

      const loginApi = proxy(
        new NextRequest('https://technosaran.me/api/admin/login', { method: 'POST' })
      );
      expect(loginApi.status).toBe(200);
      expect(loginApi.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    });

    it('sets X-Robots-Tag and omits wildcard CORS on public /api/* routes', () => {
      const res = proxy(new NextRequest('https://technosaran.me/api/portfolio/data'));
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    });
  });

  describe('Admin Route Handlers Hardening', () => {
    it('enforces SameSite=Strict cookie, Origin check, and sanitized 500s on login and logout', async () => {
      const missingOriginReq = new NextRequest('https://technosaran.me/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: AUTH_CONFIG.ADMIN_EMAIL, password: 'SecretPassword1!' }),
      });
      expect((await postAdminLogin(missingOriginReq)).status).toBe(403);

      mockServices.authenticate.mockResolvedValueOnce({
        success: true,
        token: 'a'.repeat(64) + '.' + 'b'.repeat(64),
        status: 200,
      });
      const validLoginReq = new NextRequest('https://technosaran.me/api/admin/login', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ email: AUTH_CONFIG.ADMIN_EMAIL, password: 'SecretPassword1!' }),
      });
      const loginRes = await postAdminLogin(validLoginReq);
      expect(loginRes.status).toBe(200);
      expect(loginRes.headers.get('Cache-Control')).toBe('no-store');
      expect(loginRes.headers.get('set-cookie')?.toLowerCase()).toContain('samesite=strict');
      expect(loginRes.headers.get('set-cookie')?.toLowerCase()).toContain('httponly');

      vi.stubEnv('NODE_ENV', 'production');
      try {
        mockServices.authenticate.mockResolvedValueOnce({
          success: true,
          token: 'a'.repeat(64) + '.' + 'b'.repeat(64),
          status: 200,
        });
        const prodHttpsRes = await postAdminLogin(
          new NextRequest('https://technosaran.me/api/admin/login', {
            method: 'POST',
            headers: {
              origin: 'https://technosaran.me',
              'content-type': 'application/json',
              'x-real-ip': '203.0.113.31',
            },
            body: JSON.stringify({ email: AUTH_CONFIG.ADMIN_EMAIL, password: 'SecretPassword1!' }),
          })
        );
        expect(prodHttpsRes.headers.get('set-cookie')?.toLowerCase()).toContain('secure');

        mockServices.authenticate.mockResolvedValueOnce({
          success: true,
          token: 'a'.repeat(64) + '.' + 'b'.repeat(64),
          status: 200,
        });
        const prodLocalhostRes = await postAdminLogin(
          new NextRequest('http://localhost:3000/api/admin/login', {
            method: 'POST',
            headers: {
              origin: 'http://localhost:3000',
              'content-type': 'application/json',
              'x-real-ip': '203.0.113.32',
            },
            body: JSON.stringify({ email: AUTH_CONFIG.ADMIN_EMAIL, password: 'SecretPassword1!' }),
          })
        );
        expect(prodLocalhostRes.headers.get('set-cookie')?.toLowerCase()).not.toContain('; secure');
      } finally {
        vi.stubEnv('NODE_ENV', 'test');
      }

      mockServices.authenticate.mockRejectedValueOnce(new Error('pg password=topsecret leaked'));
      const errLoginRes = await postAdminLogin(
        new NextRequest('https://technosaran.me/api/admin/login', {
          method: 'POST',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ email: AUTH_CONFIG.ADMIN_EMAIL, password: 'SecretPassword1!' }),
        })
      );
      expect(errLoginRes.status).toBe(500);
      const errLoginBody = await errLoginRes.json();
      expect(errLoginBody.error).not.toContain('topsecret');

      expect(
        (await postAdminLogout(new NextRequest('https://technosaran.me/api/admin/logout', { method: 'POST' }))).status
      ).toBe(403);

      mockServices.logout.mockResolvedValueOnce(true);
      const logoutRes = await postAdminLogout(
        new NextRequest('https://technosaran.me/api/admin/logout', {
          method: 'POST',
          headers: { origin: 'https://technosaran.me' },
        })
      );
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.headers.get('set-cookie')?.toLowerCase()).toContain('samesite=strict');
    });

    it('verifies currentPassword on /api/admin/change-password and clears session cookie on success', async () => {
      mockServices.verifyCurrentPassword.mockResolvedValueOnce(false);
      const wrongCurReq = new NextRequest('https://technosaran.me/api/admin/change-password', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: 'WrongCurrentPassword',
          newPassword: 'NewStrongPassword#1',
        }),
      });
      const wrongRes = await postChangePassword(wrongCurReq);
      expect(wrongRes.status).toBe(401);
      expect(await wrongRes.json()).toEqual({
        success: false,
        error: 'Current password is incorrect.',
      });
      expect(mockServices.changePassword).not.toHaveBeenCalled();

      mockServices.verifyCurrentPassword.mockResolvedValueOnce(true);
      mockServices.changePassword.mockResolvedValueOnce(true);
      const validReq = new NextRequest('https://technosaran.me/api/admin/change-password', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: 'CorrectCurrentPassword',
          newPassword: 'NewStrongPassword#1',
        }),
      });
      const okRes = await postChangePassword(validReq);
      expect(okRes.status).toBe(200);
      expect(okRes.headers.get('Cache-Control')).toBe('no-store');
      expect(okRes.headers.get('set-cookie')).toContain('Max-Age=0');
      expect(okRes.headers.get('set-cookie')?.toLowerCase()).toContain('samesite=strict');
    });

    it('rejects strict non-INT4 IDs, CSRF mismatches, and raw error leaks on CRUD endpoints', async () => {
      const badIdRes = await putAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects/12abc', {
          method: 'PUT',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ title: 'Updated Title' }),
        }),
        { params: Promise.resolve({ id: '12abc' }) }
      );
      expect(badIdRes.status).toBe(400);

      const overflowIdRes = await deleteAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects/2147483648', {
          method: 'DELETE',
          headers: { origin: 'https://technosaran.me' },
        }),
        { params: Promise.resolve({ id: '2147483648' }) }
      );
      expect(overflowIdRes.status).toBe(400);

      mockServices.createProject.mockRejectedValueOnce(new Error('DB connection string: postgres://secret@host'));
      const errRes = await postAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects', {
          method: 'POST',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            title: 'Test Project',
            description: 'Valid project description',
          }),
        })
      );
      expect(errRes.status).toBe(500);
      expect(errRes.headers.get('Cache-Control')).toBe('no-store');
      const errBody = await errRes.json();
      expect(errBody.error).toBe('Database error creating project');
      expect(errBody.error).not.toContain('postgres://');

      mockServices.createProject.mockRejectedValueOnce(
        new Error('Project with this title or repository URL already exists')
      );
      const conflictRes = await postAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects', {
          method: 'POST',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            title: 'Duplicate Project',
            description: 'Valid project description',
          }),
        })
      );
      expect(conflictRes.status).toBe(409);

      mockServices.updateProject.mockRejectedValueOnce(new Error('Project with ID 99 not found'));
      const notFoundRes = await putAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects/99', {
          method: 'PUT',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ title: 'Updated Title' }),
        }),
        { params: Promise.resolve({ id: '99' }) }
      );
      expect(notFoundRes.status).toBe(404);

      const nonJsonRes = await postAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects', {
          method: 'POST',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'text/plain',
          },
          body: '{}',
        })
      );
      expect(nonJsonRes.status).toBe(415);

      mockServices.updateProject.mockClear();
      const emptyPutRes = await putAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects/1', {
          method: 'PUT',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: '{}',
        }),
        { params: Promise.resolve({ id: '1' }) }
      );
      expect(emptyPutRes.status).toBe(400);
      expect(mockServices.updateProject).not.toHaveBeenCalled();

      mockServices.updateProject.mockRejectedValueOnce(
        Object.assign(new Error('Failed query: update "projects" set "slug" = $1'), {
          cause: { code: '23505' },
        })
      );
      const wrappedConflictRes = await putAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects/1', {
          method: 'PUT',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ title: 'Dup Slug' }),
        }),
        { params: Promise.resolve({ id: '1' }) }
      );
      expect(wrappedConflictRes.status).toBe(409);
      expect(JSON.stringify(await wrappedConflictRes.json())).not.toContain('Failed query');

      mockServices.updateProject.mockRejectedValueOnce(
        Object.assign(new Error('Failed query: invalid byte sequence'), {
          cause: { code: '22021' },
        })
      );
      const wrappedInvalidRes = await putAdminProject(
        new NextRequest('https://technosaran.me/api/admin/projects/1', {
          method: 'PUT',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ title: 'Bad Input' }),
        }),
        { params: Promise.resolve({ id: '1' }) }
      );
      expect(wrappedInvalidRes.status).toBe(400);
      expect(JSON.stringify(await wrappedInvalidRes.json())).not.toContain('Failed query');

      mockServices.updateProfile.mockRejectedValueOnce(
        Object.assign(new Error('Failed query: invalid byte sequence'), {
          cause: { code: '22021' },
        })
      );
      const profileInvalidRes = await putAdminProfile(
        new NextRequest('https://technosaran.me/api/admin/profile', {
          method: 'PUT',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ full_name: 'Saran R' }),
        })
      );
      expect(profileInvalidRes.status).toBe(400);
      expect(JSON.stringify(await profileInvalidRes.json())).not.toContain('Failed query');
    });
  });

  describe('Public API Caching, Sanitized 500s & SSE Stream Cleanup', () => {
    it('sanitizes 500 errors on /api/activity/github', async () => {
      mockServices.fetchGitHubData.mockRejectedValueOnce(new Error('GitHub token=ghp_secret123 failed'));
      const res = await getGithubActivity(
        new NextRequest('https://technosaran.me/api/activity/github', {
          headers: { 'x-real-ip': '203.0.113.20' },
        })
      );
      expect(res.status).toBe(500);
      const body = await res.json();
      expect(body).toEqual({ error: 'Failed to fetch GitHub data' });
    });

    it('caches non-live /api/activity/leetcode responses and marks ?live=1 as no-store', async () => {
      mockServices.fetchLeetCodeData.mockResolvedValue({
        username: 'techno_saran',
        source: 'live',
      });

      const cachedRes = await getLeetcodeActivity(
        new NextRequest('https://technosaran.me/api/activity/leetcode', {
          headers: { 'x-real-ip': '203.0.113.23' },
        })
      );
      expect(cachedRes.status).toBe(200);
      expect(cachedRes.headers.get('Cache-Control')).toBe(
        'public, s-maxage=300, stale-while-revalidate=600'
      );
      expect(mockServices.fetchLeetCodeData).toHaveBeenLastCalledWith('techno_saran', {
        revalidate: 300,
      });

      const liveRes = await getLeetcodeActivity(
        new NextRequest('https://technosaran.me/api/activity/leetcode?live=1', {
          headers: { 'x-real-ip': '203.0.113.24' },
        })
      );
      expect(liveRes.status).toBe(200);
      expect(liveRes.headers.get('Cache-Control')).toBe(
        'no-store, no-cache, must-revalidate, max-age=0'
      );
      expect(liveRes.headers.get('CDN-Cache-Control')).toBe('no-store');
      expect(mockServices.fetchLeetCodeData).toHaveBeenLastCalledWith('techno_saran', undefined);
    });

    it('returns CDN cache headers on /api/portfolio/data when backed by DB and no-store when live=1', async () => {
      vi.stubEnv('DATABASE_URL', 'postgres://user:pass@localhost:5432/db');
      mockServices.getProfile.mockResolvedValue({ full_name: 'Saran R' });
      mockServices.getAllProjects.mockResolvedValue([]);
      mockServices.getAllSkills.mockResolvedValue([]);
      mockServices.getAllExperience.mockResolvedValue([]);
      mockServices.getAllCertificates.mockResolvedValue([]);

      const res = await getPortfolioData(
        new NextRequest('https://technosaran.me/api/portfolio/data', {
          headers: { 'x-real-ip': '203.0.113.21' },
        })
      );
      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('public, s-maxage=30, stale-while-revalidate=60');

      // Verify sequential execution (max 1 in-flight query at a time for Neon pool safety)
      let inFlight = 0;
      let maxInFlight = 0;
      const track = <T,>(val: T) => async () => {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((r) => setTimeout(r, 5));
        inFlight -= 1;
        return val;
      };
      mockServices.getProfile.mockImplementationOnce(track({ full_name: 'Saran R' }));
      mockServices.getAllProjects.mockImplementationOnce(track([]));
      mockServices.getAllSkills.mockImplementationOnce(track([]));
      mockServices.getAllExperience.mockImplementationOnce(track([]));
      mockServices.getAllCertificates.mockImplementationOnce(track([]));

      const seqRes = await getPortfolioData(
        new NextRequest('https://technosaran.me/api/portfolio/data', {
          headers: { 'x-real-ip': '203.0.113.25' },
        })
      );
      expect(seqRes.status).toBe(200);
      expect(maxInFlight).toBe(1);

      const liveRes = await getPortfolioData(
        new NextRequest('https://technosaran.me/api/portfolio/data?live=1&t=123', {
          headers: { 'x-real-ip': '203.0.113.22' },
        })
      );
      expect(liveRes.status).toBe(200);
      expect(liveRes.headers.get('Cache-Control')).toBe('no-store, no-cache, must-revalidate, max-age=0');
      expect(liveRes.headers.get('CDN-Cache-Control')).toBe('no-store');
      expect(liveRes.headers.get('Vercel-CDN-Cache-Control')).toBe('no-store');
    });

    it('pushes real-time update events over /api/portfolio/stream when notifyDataChanged is called', async () => {
      const res = await getPortfolioStream(
        new NextRequest('https://technosaran.me/api/portfolio/stream', {
          headers: { 'x-real-ip': '203.0.113.29' },
        })
      );
      expect(res.status).toBe(200);

      const reader = res.body?.getReader();
      expect(reader).toBeDefined();
      const decoder = new TextDecoder();

      const firstChunk = await reader?.read();
      expect(decoder.decode(firstChunk?.value)).toContain('"type":"connected"');

      notifyDataChanged({ table: 'projects', action: 'create' });

      const updateChunk = await reader?.read();
      const decodedUpdate = decoder.decode(updateChunk?.value);
      expect(decodedUpdate).toContain('"type":"update"');
      expect(decodedUpdate).toContain('"table":"projects"');

      await reader?.cancel();
      expect(portfolioEvents.listenerCount('portfolio_update')).toBe(0);
    });

    it('cleans up SSE listener on stream cancel() and caps concurrent listeners at 50', async () => {
      const res = await getPortfolioStream(
        new NextRequest('https://technosaran.me/api/portfolio/stream', {
          headers: { 'x-real-ip': '203.0.113.30' },
        })
      );
      expect(res.status).toBe(200);
      expect(portfolioEvents.listenerCount('portfolio_update')).toBe(1);

      const reader = res.body?.getReader();
      expect(reader).toBeDefined();
      await reader?.read();
      await reader?.cancel();

      expect(portfolioEvents.listenerCount('portfolio_update')).toBe(0);

      for (let i = 0; i < 50; i++) {
        portfolioEvents.on('portfolio_update', () => {});
      }
      const overCapRes = await getPortfolioStream(
        new NextRequest('https://technosaran.me/api/portfolio/stream', {
          headers: { 'x-real-ip': '203.0.113.31' },
        })
      );
      expect(overCapRes.status).toBe(503);
    });

    it('emits ISR-safe CSP on page requests, strict CSP on metadata routes, and leaves SVG routes untouched', () => {
      const res = proxy(new NextRequest('https://technosaran.me/'));
      const csp = res.headers.get('Content-Security-Policy') || '';
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("base-uri 'self'");
      expect(csp).toContain("form-action 'self'");

      const llmsRes = proxy(new NextRequest('https://technosaran.me/llms.txt'));
      expect(llmsRes.headers.get('Content-Security-Policy')).toBe(
        "default-src 'none'; frame-ancestors 'none'"
      );
      expect(llmsRes.headers.get('X-Robots-Tag')).toBeNull();

      const svgRouteRes = proxy(new NextRequest('https://technosaran.me/api/github-chart'));
      expect(svgRouteRes.headers.get('Content-Security-Policy')).toBeNull();
    });
  });
});
