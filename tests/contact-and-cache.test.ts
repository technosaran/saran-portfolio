import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockState = vi.hoisted(() => ({
  requireAdminAuth: vi.fn(),
  createMessage: vi.fn(),
  getAllMessages: vi.fn(),
  deleteMessage: vi.fn(),
  getProfile: vi.fn(),
  getAllProjects: vi.fn(),
  getAllSkills: vi.fn(),
  getAllExperience: vi.fn(),
  getAllCertificates: vi.fn(),
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  notifyDataChanged: vi.fn(),
}));

vi.mock('next/cache', () => ({
  unstable_cache: <T extends (...args: unknown[]) => Promise<unknown>>(fn: T) => fn,
  revalidateTag: mockState.revalidateTag,
  revalidatePath: mockState.revalidatePath,
}));

vi.mock('@/lib/realtime/events', () => ({
  notifyDataChanged: mockState.notifyDataChanged,
}));

vi.mock('@/lib/security/guards', () => ({
  requireAdminAuth: mockState.requireAdminAuth,
}));

vi.mock('@/services/messages.service', () => ({
  messagesService: {
    createMessage: mockState.createMessage,
    getAllMessages: mockState.getAllMessages,
    deleteMessage: mockState.deleteMessage,
  },
}));

vi.mock('@/services/profile.service', () => ({
  profileService: {
    getProfile: mockState.getProfile,
  },
}));

vi.mock('@/services/projects.service', () => ({
  projectsService: {
    getAllProjects: mockState.getAllProjects,
  },
}));

vi.mock('@/services/skills.service', () => ({
  skillsService: {
    getAllSkills: mockState.getAllSkills,
  },
}));

vi.mock('@/services/experience.service', () => ({
  experienceService: {
    getAllExperience: mockState.getAllExperience,
  },
}));

vi.mock('@/services/certificates.service', () => ({
  certificatesService: {
    getAllCertificates: mockState.getAllCertificates,
  },
}));

import { clearRateLimitsForTest } from '../src/lib/security/rate-limit';
import { POST as postContact } from '../src/app/api/contact/route';
import { GET as getAdminMessages } from '../src/app/api/admin/messages/route';
import { DELETE as deleteAdminMessage } from '../src/app/api/admin/messages/[id]/route';
import { GET as getAdminData } from '../src/app/api/admin/data/route';
import { invalidatePortfolioCache, PORTFOLIO_CACHE_TAG } from '../src/lib/cache/revalidate';
import {
  getCachedPortfolioData,
  getCachedProfile,
  getCachedExternalActivity,
} from '../src/lib/data/portfolio-cache';
import { FALLBACK_PROFILE, FALLBACK_PROJECTS } from '../src/lib/fallback-data';
import { getEntityInfo, getCandidateLogoUrls, getLogoDevUrl } from '../src/lib/logos';
import { fetchLeetCodeData } from '../src/services/leetcode.service';

describe('Task 3: Contact API, Admin Inbox, Caching, LeetCode & Logos', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    clearRateLimitsForTest();
    vi.stubEnv('DATABASE_URL', 'postgres://user:pass@localhost:5432/db');
    mockState.requireAdminAuth.mockResolvedValue({
      authorized: true,
      email: 'iamsaran.ai@gmail.com',
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  describe('POST /api/contact', () => {
    it('persists valid submission, strips XSS tags, formats topic, and returns 201', async () => {
      mockState.createMessage.mockResolvedValueOnce({
        id: 42,
        name: 'Recruiter',
        email: 'recruiter@company.example',
        message: '[AI/ML Role] Hello Saran! alert(1) Lets connect.',
        created_at: new Date(),
      });

      const req = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.1',
        },
        body: JSON.stringify({
          name: '<b>Recruiter</b>',
          email: 'recruiter@company.example',
          topic: 'AI/ML <img src=x>Role',
          message: 'Hello Saran! <script>alert(1)</script> Lets connect.',
          company_website: '',
        }),
      });

      const res = await postContact(req);
      const body = await res.json();

      expect(res.status).toBe(201);
      expect(body).toEqual({
        success: true,
        message: 'Message received! Saran will get back to you soon.',
        id: 42,
      });

      expect(mockState.createMessage).toHaveBeenCalledTimes(1);
      expect(mockState.createMessage).toHaveBeenCalledWith({
        name: 'Recruiter',
        email: 'recruiter@company.example',
        message: '[AI/ML Role] Hello Saran! alert(1) Lets connect.',
      });
    });

    it('returns 200 silently without persisting when honeypot is populated', async () => {
      const req = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.2',
        },
        body: JSON.stringify({
          name: 'Spam Bot',
          email: 'bot@spam.example',
          message: 'Buy backlinks immediately!',
          company_website: 'https://spam.example',
        }),
      });

      const res = await postContact(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body).toEqual({ success: true, message: 'Message received.' });
      expect(mockState.createMessage).not.toHaveBeenCalled();
    });

    it('returns 400 for invalid email or short message', async () => {
      const badEmailReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.3',
        },
        body: JSON.stringify({
          name: 'Visitor',
          email: 'not-an-email',
          message: 'Valid length message',
        }),
      });
      expect((await postContact(badEmailReq)).status).toBe(400);

      const shortMsgReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.4',
        },
        body: JSON.stringify({
          name: 'Visitor',
          email: '',
          message: 'Hi',
        }),
      });
      expect((await postContact(shortMsgReq)).status).toBe(400);
      expect(mockState.createMessage).not.toHaveBeenCalled();
    });

    it('enforces rate limit of 5 attempts and returns 429 with Retry-After', async () => {
      mockState.createMessage.mockResolvedValue({
        id: 1,
        name: 'Visitor',
        email: null,
        message: 'Hello there!',
        created_at: new Date(),
      });

      const makeReq = () =>
        new NextRequest('https://technosaran.me/api/contact', {
          method: 'POST',
          headers: {
            origin: 'https://technosaran.me',
            'content-type': 'application/json',
            'x-real-ip': '198.51.100.55',
          },
          body: JSON.stringify({
            name: 'Visitor',
            message: 'Hello there, checking rate limits!',
          }),
        });

      for (let i = 0; i < 5; i++) {
        const res = await postContact(makeReq());
        expect(res.status).toBe(201);
      }

      const limitedRes = await postContact(makeReq());
      expect(limitedRes.status).toBe(429);
      expect(Number(limitedRes.headers.get('Retry-After'))).toBeGreaterThan(0);
    });

    it('rejects cross-site Origin with 403 and non-JSON with 415', async () => {
      const crossOriginReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://evil.example',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.5',
        },
        body: JSON.stringify({ name: 'Visitor', message: 'Hello there!' }),
      });
      expect((await postContact(crossOriginReq)).status).toBe(403);

      const secFetchCrossReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'sec-fetch-site': 'cross-site',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.6',
        },
        body: JSON.stringify({ name: 'Visitor', message: 'Hello there!' }),
      });
      expect((await postContact(secFetchCrossReq)).status).toBe(403);

      const nonJsonReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'text/plain',
          'x-real-ip': '198.51.100.7',
        },
        body: 'name=Visitor',
      });
      expect((await postContact(nonJsonReq)).status).toBe(415);

      const oversizedReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.99',
        },
        body: JSON.stringify({
          name: 'Visitor',
          message: 'A'.repeat(20_000),
        }),
      });
      expect((await postContact(oversizedReq)).status).toBe(413);
      expect(mockState.createMessage).not.toHaveBeenCalled();
    });

    it('returns 503 when DATABASE_URL is unset and sanitized 500 on DB failure', async () => {
      vi.stubEnv('DATABASE_URL', '');
      const noDbReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.8',
        },
        body: JSON.stringify({ name: 'Visitor', message: 'Hello there!' }),
      });
      expect((await postContact(noDbReq)).status).toBe(503);

      vi.stubEnv('DATABASE_URL', 'postgres://user:pass@localhost:5432/db');
      mockState.createMessage.mockRejectedValueOnce(new Error('postgres://secret:password@db failed'));
      const dbErrReq = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          origin: 'https://technosaran.me',
          'content-type': 'application/json',
          'x-real-ip': '198.51.100.9',
        },
        body: JSON.stringify({ name: 'Visitor', message: 'Hello there!' }),
      });
      const errRes = await postContact(dbErrReq);
      const errBody = await errRes.json();
      expect(errRes.status).toBe(500);
      expect(errBody.error).toBe('Could not send message right now. Please try email or WhatsApp.');
      expect(errBody.error).not.toContain('postgres://');
    });
  });

  describe('Admin Messages Inbox Endpoints', () => {
    it('GET /api/admin/messages enforces auth and returns messages', async () => {
      mockState.requireAdminAuth.mockResolvedValueOnce({
        authorized: false,
        response: new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401 }),
      });
      const unauthRes = await getAdminMessages(new NextRequest('https://technosaran.me/api/admin/messages'));
      expect(unauthRes.status).toBe(401);

      mockState.getAllMessages.mockResolvedValueOnce([{ id: 1, name: 'Test', email: null, message: 'Hello' }]);
      const okRes = await getAdminMessages(new NextRequest('https://technosaran.me/api/admin/messages'));
      expect(okRes.status).toBe(200);
      expect(okRes.headers.get('Cache-Control')).toBe('no-store');
      expect(await okRes.json()).toEqual({
        success: true,
        messages: [{ id: 1, name: 'Test', email: null, message: 'Hello' }],
      });
    });

    it('GET /api/admin/data includes messages alongside portfolio entities', async () => {
      mockState.getProfile.mockResolvedValueOnce(FALLBACK_PROFILE);
      mockState.getAllProjects.mockResolvedValueOnce([]);
      mockState.getAllExperience.mockResolvedValueOnce([]);
      mockState.getAllSkills.mockResolvedValueOnce([]);
      mockState.getAllCertificates.mockResolvedValueOnce([]);
      mockState.getAllMessages.mockResolvedValueOnce([
        { id: 7, name: 'Alice', email: 'alice@example.org', message: 'Hello!' },
      ]);

      const res = await getAdminData(new NextRequest('https://technosaran.me/api/admin/data'));
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.data.messages).toHaveLength(1);
      expect(json.data.messages[0].id).toBe(7);
    });

    it('DELETE /api/admin/messages/[id] validates auth, CSRF, ID, 404, and 200', async () => {
      const noOriginRes = await deleteAdminMessage(
        new NextRequest('https://technosaran.me/api/admin/messages/1', { method: 'DELETE' }),
        { params: Promise.resolve({ id: '1' }) }
      );
      expect(noOriginRes.status).toBe(403);

      mockState.requireAdminAuth.mockResolvedValueOnce({
        authorized: false,
        response: new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401 }),
      });
      const unauthRes = await deleteAdminMessage(
        new NextRequest('https://technosaran.me/api/admin/messages/1', {
          method: 'DELETE',
          headers: { origin: 'https://technosaran.me' },
        }),
        { params: Promise.resolve({ id: '1' }) }
      );
      expect(unauthRes.status).toBe(401);

      const badIdRes = await deleteAdminMessage(
        new NextRequest('https://technosaran.me/api/admin/messages/abc', {
          method: 'DELETE',
          headers: { origin: 'https://technosaran.me' },
        }),
        { params: Promise.resolve({ id: 'abc' }) }
      );
      expect(badIdRes.status).toBe(400);

      mockState.deleteMessage.mockResolvedValueOnce(false);
      const notFoundRes = await deleteAdminMessage(
        new NextRequest('https://technosaran.me/api/admin/messages/999', {
          method: 'DELETE',
          headers: { origin: 'https://technosaran.me' },
        }),
        { params: Promise.resolve({ id: '999' }) }
      );
      expect(notFoundRes.status).toBe(404);

      mockState.deleteMessage.mockResolvedValueOnce(true);
      const okRes = await deleteAdminMessage(
        new NextRequest('https://technosaran.me/api/admin/messages/12', {
          method: 'DELETE',
          headers: { origin: 'https://technosaran.me' },
        }),
        { params: Promise.resolve({ id: '12' }) }
      );
      expect(okRes.status).toBe(200);
      expect(mockState.deleteMessage).toHaveBeenCalledWith(12);
    });
  });

  describe('Logo Resolver & Entity Matching', () => {
    it('does not falsely match C to Oracle and resolves Oracle cleanly', () => {
      expect(getEntityInfo('C')).toBeNull();
      expect(getEntityInfo('Go')).toBeNull();
      expect(getEntityInfo('Kubernetes')?.displayName).toBe('Kubernetes');
      expect(getEntityInfo('Drizzle ORM')?.displayName).toBe('Drizzle ORM');

      const oracle = getEntityInfo('Oracle');
      expect(oracle).not.toBeNull();
      expect(oracle?.domain).toBe('oracle.com');
      expect(oracle?.displayName).toBe('Oracle');
    });

    it('omits img.logo.dev when NEXT_PUBLIC_LOGOS_DEV_API_KEY is unset and caps size at 128 when set', () => {
      vi.stubEnv('NEXT_PUBLIC_LOGOS_DEV_API_KEY', '');
      expect(getLogoDevUrl('oracle.com')).toBe('');
      const urlsWithoutKey = getCandidateLogoUrls('Oracle', 64);
      expect(urlsWithoutKey.length).toBeGreaterThan(0);
      expect(urlsWithoutKey.some((u) => u.includes('img.logo.dev'))).toBe(false);

      vi.stubEnv('NEXT_PUBLIC_LOGOS_DEV_API_KEY', 'pk_test_123');
      const logoUrl = getLogoDevUrl('oracle.com', 160);
      expect(logoUrl).toContain('https://img.logo.dev/oracle.com?');
      expect(logoUrl).toContain('size=128');
      const urlsWithKey = getCandidateLogoUrls('Oracle', 32);
      expect(urlsWithKey.some((u) => u.includes('img.logo.dev/oracle.com'))).toBe(true);
    });

    it('uses non-purple brandColors for OpenCV and Pandas', () => {
      expect(getEntityInfo('OpenCV')?.brandColor).toBe('#0ea5e9');
      expect(getEntityInfo('Pandas')?.brandColor).toBe('#0ea5e9');
    });
  });

  describe('Portfolio Cache & Revalidation', () => {
    it('invalidatePortfolioCache uses Next.js 16 expire:0 signature and revalidates paths', () => {
      invalidatePortfolioCache();
      expect(mockState.revalidateTag).toHaveBeenCalledWith(PORTFOLIO_CACHE_TAG, { expire: 0 });
      expect(mockState.revalidatePath).toHaveBeenCalledWith('/');
      expect(mockState.revalidatePath).toHaveBeenCalledWith('/api/portfolio/data');
      expect(mockState.revalidatePath).toHaveBeenCalledWith('/sitemap.xml');
      expect(mockState.revalidatePath).toHaveBeenCalledWith('/opengraph-image');
      expect(mockState.notifyDataChanged).toHaveBeenCalledTimes(1);
    });

    it('getCachedPortfolioData and getCachedProfile return DB data when available and fallback on error/no DB', async () => {
      mockState.getProfile.mockResolvedValue({ ...FALLBACK_PROFILE, full_name: 'Saran R' });
      mockState.getAllProjects.mockResolvedValue(FALLBACK_PROJECTS);
      mockState.getAllSkills.mockResolvedValue([]);
      mockState.getAllExperience.mockResolvedValue([]);
      mockState.getAllCertificates.mockResolvedValue([]);

      const dbResult = await getCachedPortfolioData();
      expect(dbResult.dataSource).toBe('database');
      expect(dbResult.profile.full_name).toBe('Saran R');

      const profileResult = await getCachedProfile();
      expect(profileResult.full_name).toBe('Saran R');

      vi.stubEnv('DATABASE_URL', '');
      const noDbResult = await getCachedPortfolioData();
      expect(noDbResult.dataSource).toBe('fallback');
      expect(noDbResult.projects.length).toBeGreaterThan(0);

      vi.stubEnv('DATABASE_URL', 'postgres://user:pass@localhost:5432/db');
      mockState.getProfile.mockRejectedValueOnce(new Error('DB connection lost'));
      const errFallback = await getCachedPortfolioData();
      expect(errFallback.dataSource).toBe('fallback');
    });

    it('getCachedExternalActivity returns GitHub and LeetCode activity data', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
      const activity = await getCachedExternalActivity();
      expect(activity.githubData.username).toBe('technosaran');
      expect(activity.leetcodeData.username).toBe('techno_saran');
    });
  });

  describe('LeetCode Dynamic totalSubmissionNum & acceptanceRate', () => {
    it('computes totalSubmissions, acceptanceRate, allQuestionsCount and recentAcSubmissionList cleanly without fallback leakage', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              data: {
                allQuestionsCount: [
                  { difficulty: 'All', count: 4129 },
                  { difficulty: 'Easy', count: 978 },
                  { difficulty: 'Medium', count: 2155 },
                  { difficulty: 'Hard', count: 996 },
                ],
                matchedUser: {
                  username: 'techno_saran',
                  profile: { ranking: 5000001, realName: 'SARAN R', reputation: 0 },
                  submitStatsGlobal: {
                    acSubmissionNum: [
                      { difficulty: 'All', count: 1, submissions: 1 },
                      { difficulty: 'Easy', count: 1, submissions: 1 },
                      { difficulty: 'Medium', count: 0, submissions: 0 },
                      { difficulty: 'Hard', count: 0, submissions: 0 },
                    ],
                    totalSubmissionNum: [
                      { difficulty: 'All', count: 1, submissions: 3 },
                    ],
                  },
                  languageProblemCount: [{ languageName: 'Java', problemsSolved: 1 }],
                  tagProblemCounts: {
                    fundamental: [{ tagName: 'Array', tagSlug: 'array', problemsSolved: 1 }],
                    intermediate: [{ tagName: 'Hash Table', tagSlug: 'hash-table', problemsSolved: 1 }],
                    advanced: [],
                  },
                  userCalendar: {
                    streak: 1,
                    totalActiveDays: 1,
                    submissionCalendar: JSON.stringify({ '1796256000': 3 }),
                  },
                },
                recentAcSubmissionList: [
                  {
                    id: '2208289531',
                    title: 'Two Sum',
                    titleSlug: 'two-sum',
                    timestamp: '1796265363',
                    lang: 'java',
                    langName: 'Java',
                    statusDisplay: 'Accepted',
                  },
                ],
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );

      global.fetch = fetchMock as unknown as typeof fetch;

      const data = await fetchLeetCodeData('techno_saran');
      expect(data.source).toBe('live');
      expect(data.username).toBe('techno_saran');
      expect(data.totalSolved).toBe(1);
      expect(data.easySolved).toBe(1);
      expect(data.mediumSolved).toBe(0);
      expect(data.hardSolved).toBe(0);
      expect(data.totalQuestions).toBe(4129);
      expect(data.acceptedSubmissions).toBe(1);
      expect(data.totalSubmissions).toBe(3);
      expect(data.acceptanceRate).toBe(33.3);
      expect(data.languages.map((l) => l.languageName)).toEqual(['Java']);
      expect(data.topics.map((t) => t.tagSlug)).toEqual(['array', 'hash-table']);
      expect(data.recentSubmissions).toHaveLength(1);
      expect(data.recentSubmissions[0]?.title).toBe('Two Sum');
      expect(data.recentSubmissions[0]?.lang).toBe('Java');
      expect(data.calendar).toEqual([{ date: '2026-12-03', count: 3, level: 1 }]);
    });
  });
});
