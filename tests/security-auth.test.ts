import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import crypto from 'crypto';
import { NextRequest } from 'next/server';

const mockDb = vi.hoisted(() => ({
  insertValues: vi.fn(),
  findFirstSession: vi.fn(),
  deleteWhere: vi.fn(),
}));

const mockAdminRepo = vi.hoisted(() => ({
  findByEmail: vi.fn(),
  updatePasswordHash: vi.fn(),
}));

vi.mock('@/lib/db', async () => {
  const schema = await vi.importActual<typeof import('../src/lib/db/schema')>('../src/lib/db/schema');
  return {
    adminSessions: schema.adminSessions,
    db: {
      insert: vi.fn(() => ({ values: mockDb.insertValues })),
      query: {
        adminSessions: {
          findFirst: mockDb.findFirstSession,
        },
      },
      delete: vi.fn(() => ({ where: mockDb.deleteWhere })),
    },
  };
});

vi.mock('@/repositories/admin.repository', () => ({
  adminRepository: {
    findByEmail: mockAdminRepo.findByEmail,
    updatePasswordHash: mockAdminRepo.updatePasswordHash,
  },
}));

import { AUTH_CONFIG, getJwtSecret } from '../src/lib/security/auth-config';
import {
  createSession,
  hashSessionToken,
  invalidateAllSessions,
  validateSession,
} from '../src/lib/auth/session';
import { hashPassword } from '../src/lib/auth/password';
import { verifySameOriginRequest } from '../src/lib/security/csrf';
import { requireAdminAuth } from '../src/lib/security/guards';
import { clearRateLimitsForTest } from '../src/lib/security/rate-limit';
import { authService } from '../src/services/auth.service';

const VALID_TEST_SECRET = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';

describe('Security & Auth Hardening', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearRateLimitsForTest();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('getJwtSecret & AUTH_CONFIG', () => {
    it('sets session duration to 7 days', () => {
      expect(AUTH_CONFIG.SESSION_DURATION_DAYS).toBe(7);
      expect(AUTH_CONFIG.SESSION_DURATION_MS).toBe(7 * 24 * 60 * 60 * 1000);
      expect(AUTH_CONFIG.LOGIN_ACCOUNT_RATE_LIMIT_MAX).toBe(10);
    });

    it('throws when ADMIN_JWT_SECRET is missing in non-test environments', () => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('ADMIN_JWT_SECRET', '');
      expect(() => getJwtSecret()).toThrow(/CRITICAL SECURITY ERROR/);

      vi.stubEnv('NODE_ENV', 'development');
      expect(() => getJwtSecret()).toThrow(/CRITICAL SECURITY ERROR/);
    });

    it('throws when ADMIN_JWT_SECRET is shorter than 32 characters', () => {
      vi.stubEnv('NODE_ENV', 'test');
      vi.stubEnv('ADMIN_JWT_SECRET', 'too-short-secret');
      expect(() => getJwtSecret()).toThrow(/CRITICAL SECURITY ERROR/);
    });

    it('returns configured ADMIN_JWT_SECRET when >= 32 characters', () => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('ADMIN_JWT_SECRET', VALID_TEST_SECRET);
      expect(getJwtSecret()).toBe(VALID_TEST_SECRET);
    });

    it('generates and caches an ephemeral random secret only under Vitest test env when unset', () => {
      vi.stubEnv('NODE_ENV', 'test');
      vi.stubEnv('VITEST', 'true');
      vi.stubEnv('ADMIN_JWT_SECRET', '');

      const s1 = getJwtSecret();
      const s2 = getJwtSecret();
      expect(s1).toMatch(/^[a-f0-9]{64}$/);
      expect(s1).toBe(s2);
      expect(s1).not.toBe('development_secret_key_neon_portfolio_saran');
    });
  });

  describe('createSession & validateSession (fail closed)', () => {
    beforeEach(() => {
      vi.stubEnv('ADMIN_JWT_SECRET', VALID_TEST_SECRET);
    });

    it('throws if createSession fails to persist session to DB', async () => {
      mockDb.insertValues.mockRejectedValueOnce(new Error('DB write error'));
      await expect(createSession(AUTH_CONFIG.ADMIN_EMAIL, 'Vitest', '127.0.0.1')).rejects.toThrow(
        /Failed to persist admin session/
      );
    });

    it('rejects legacy Base64 HMAC tokens without dot separator', async () => {
      const data = `${AUTH_CONFIG.ADMIN_EMAIL}:${Date.now()}`;
      const hmac = crypto.createHmac('sha256', VALID_TEST_SECRET).update(data).digest('hex');
      const legacyToken = Buffer.from(`${data}:${hmac}`).toString('base64');

      const result = await validateSession(legacyToken);
      expect(result).toEqual({ valid: false });
      expect(mockDb.findFirstSession).not.toHaveBeenCalled();
    });

    it('fails closed when DB query throws during validateSession', async () => {
      mockDb.insertValues.mockResolvedValueOnce(undefined);
      const token = await createSession(AUTH_CONFIG.ADMIN_EMAIL);

      mockDb.findFirstSession.mockRejectedValueOnce(new Error('Connection timeout'));
      const result = await validateSession(token);
      expect(result).toEqual({ valid: false });
    });

    it('validates properly signed active DB session and rejects tampered signature', async () => {
      mockDb.insertValues.mockResolvedValueOnce(undefined);
      const token = await createSession(AUTH_CONFIG.ADMIN_EMAIL);

      mockDb.findFirstSession.mockResolvedValueOnce({
        session_token: token,
        admin_email: AUTH_CONFIG.ADMIN_EMAIL,
        expires_at: new Date(Date.now() + 60_000),
      });

      const validRes = await validateSession(token);
      expect(validRes).toEqual({ valid: true, email: AUTH_CONFIG.ADMIN_EMAIL });

      const [raw] = token.split('.');
      const tampered = `${raw}.${'0'.repeat(64)}`;
      const tamperedRes = await validateSession(tampered);
      expect(tamperedRes).toEqual({ valid: false });
    });

    it('stores SHA-256 hash of session token instead of raw token', async () => {
      mockDb.insertValues.mockResolvedValueOnce(undefined);
      const token = await createSession(AUTH_CONFIG.ADMIN_EMAIL, 'Vitest', '127.0.0.1');

      expect(mockDb.insertValues).toHaveBeenCalledTimes(1);
      const inserted = mockDb.insertValues.mock.calls[0]?.[0];
      expect(inserted.session_token).toBe(hashSessionToken(token));
      expect(inserted.session_token).not.toBe(token);
      expect(inserted.session_token).toMatch(/^[a-f0-9]{64}$/);
    });

    it('fails loudly when invalidateAllSessions DB delete errors during changePassword', async () => {
      mockDb.deleteWhere.mockRejectedValueOnce(new Error('DB connection dropped'));
      const revoked = await invalidateAllSessions(AUTH_CONFIG.ADMIN_EMAIL);
      expect(revoked).toBe(false);

      mockAdminRepo.updatePasswordHash.mockResolvedValueOnce(true);
      mockDb.deleteWhere.mockRejectedValueOnce(new Error('DB connection dropped'));
      await expect(
        authService.changePassword(AUTH_CONFIG.ADMIN_EMAIL, 'NewStrongPass#2026')
      ).rejects.toThrow(/session revocation failed/i);
    });
  });

  describe('verifySameOriginRequest (CSRF guard)', () => {
    it('allows requests with matching Origin header', () => {
      const req = new NextRequest('http://localhost:3000/api/admin/projects', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'application/json',
        },
      });
      expect(verifySameOriginRequest(req, { requireJson: true })).toEqual({ ok: true });
    });

    it('allows requests matching NEXT_PUBLIC_SITE_URL via Referer when Origin is absent', () => {
      vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://technosaran.me');
      const req = new NextRequest('https://technosaran.me/api/contact', {
        method: 'POST',
        headers: {
          referer: 'https://technosaran.me/#contact',
          'content-type': 'application/json; charset=utf-8',
        },
      });
      expect(verifySameOriginRequest(req, { requireJson: true })).toEqual({ ok: true });
    });

    it('rejects mismatched Origin, missing Origin+Referer, and cross-site sec-fetch-site', () => {
      const mismatched = new NextRequest('http://localhost:3000/api/admin/projects', {
        method: 'POST',
        headers: { origin: 'https://evil.example' },
      });
      expect(verifySameOriginRequest(mismatched)).toMatchObject({ ok: false, status: 403 });

      const missingHeaders = new NextRequest('http://localhost:3000/api/admin/projects', {
        method: 'POST',
      });
      expect(verifySameOriginRequest(missingHeaders)).toMatchObject({ ok: false, status: 403 });

      const crossSite = new NextRequest('http://localhost:3000/api/admin/projects', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'sec-fetch-site': 'cross-site',
        },
      });
      expect(verifySameOriginRequest(crossSite)).toMatchObject({ ok: false, status: 403 });
    });

    it('enforces application/json when requireJson is true', () => {
      const wrongType = new NextRequest('http://localhost:3000/api/admin/projects', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'text/plain',
        },
      });
      expect(verifySameOriginRequest(wrongType, { requireJson: true })).toMatchObject({
        ok: false,
        status: 415,
      });
    });
  });

  describe('requireAdminAuth', () => {
    it('returns generic 500 response instead of throwing if secret verification errors', async () => {
      vi.stubEnv('ADMIN_JWT_SECRET', VALID_TEST_SECRET);
      mockDb.insertValues.mockResolvedValueOnce(undefined);
      const token = await createSession(AUTH_CONFIG.ADMIN_EMAIL);

      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('ADMIN_JWT_SECRET', '');

      const req = new NextRequest('http://localhost:3000/api/admin/data', {
        headers: { cookie: `${AUTH_CONFIG.COOKIE_NAME}=${token}` },
      });

      const auth = await requireAdminAuth(req);
      expect(auth.authorized).toBe(false);
      if (!auth.authorized) {
        expect(auth.response.status).toBe(500);
        const body = await auth.response.json();
        expect(body).toEqual({ success: false, error: 'Authentication service unavailable' });
      }
    });
  });

  describe('authService.authenticate & verifyCurrentPassword', () => {
    beforeEach(() => {
      vi.stubEnv('ADMIN_JWT_SECRET', VALID_TEST_SECRET);
    });

    it('returns uniform 401 for unauthorized email vs wrong password (no enumeration)', async () => {
      const passwordHash = await hashPassword('CorrectAdminPass#1');
      mockAdminRepo.findByEmail.mockResolvedValue({
        id: 1,
        email: AUTH_CONFIG.ADMIN_EMAIL,
        password_hash: passwordHash,
      });

      const unauthorizedRes = await authService.authenticate('intruder@other.com', 'anything', '1.1.1.1');
      const wrongPassRes = await authService.authenticate(AUTH_CONFIG.ADMIN_EMAIL, 'wrong-password', '1.1.1.2');

      expect(unauthorizedRes).toEqual({
        success: false,
        error: 'Invalid email or password.',
        status: 401,
      });
      expect(wrongPassRes).toEqual(unauthorizedRes);
    });

    it('enforces global per-account rate limit even across rotating IPs', async () => {
      const passwordHash = await hashPassword('CorrectAdminPass#1');
      mockAdminRepo.findByEmail.mockResolvedValue({
        id: 1,
        email: AUTH_CONFIG.ADMIN_EMAIL,
        password_hash: passwordHash,
      });

      for (let i = 1; i <= AUTH_CONFIG.LOGIN_ACCOUNT_RATE_LIMIT_MAX; i++) {
        const res = await authService.authenticate(
          AUTH_CONFIG.ADMIN_EMAIL,
          'wrong-password',
          `10.0.0.${i}`
        );
        expect(res.status).toBe(401);
      }

      const blockedRes = await authService.authenticate(
        AUTH_CONFIG.ADMIN_EMAIL,
        'CorrectAdminPass#1',
        '10.0.0.99'
      );
      expect(blockedRes.success).toBe(false);
      expect(blockedRes.status).toBe(429);
    });

    it('verifyCurrentPassword validates admin current password accurately', async () => {
      const passwordHash = await hashPassword('CurrentSecret#99');
      mockAdminRepo.findByEmail.mockResolvedValue({
        id: 1,
        email: AUTH_CONFIG.ADMIN_EMAIL,
        password_hash: passwordHash,
      });

      expect(await authService.verifyCurrentPassword(AUTH_CONFIG.ADMIN_EMAIL, 'CurrentSecret#99')).toBe(true);
      expect(await authService.verifyCurrentPassword(AUTH_CONFIG.ADMIN_EMAIL, 'WrongSecret')).toBe(false);
      expect(await authService.verifyCurrentPassword('other@example.com', 'CurrentSecret#99')).toBe(false);
    });
  });
});
