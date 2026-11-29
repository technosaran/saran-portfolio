import crypto from 'crypto';
import { db, adminSessions } from '@/lib/db';
import { eq, and, gt } from 'drizzle-orm';
import { AUTH_CONFIG, getJwtSecret } from '@/lib/security/auth-config';

/**
 * Creates a new database-backed session token.
 * Throws if the session cannot be persisted so unpersisted tokens are never issued.
 */
export async function createSession(
  email: string,
  userAgent?: string | null,
  ipAddress?: string | null
): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const secret = getJwtSecret();
  const signature = crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
  const token = `${rawToken}.${signature}`;

  const expiresAt = new Date(Date.now() + AUTH_CONFIG.SESSION_DURATION_MS);

  try {
    await db.insert(adminSessions).values({
      session_token: token,
      admin_email: email.trim().toLowerCase(),
      expires_at: expiresAt,
      user_agent: userAgent?.slice(0, 500) || null,
      ip_address: ipAddress?.slice(0, 100) || null,
    });
  } catch (err) {
    console.error('[SESSION ERROR] Failed to record session in database:', err);
    throw new Error('Failed to persist admin session');
  }

  return token;
}

/**
 * Verifies the cryptographic `rawToken.signature` format and HMAC signature in constant time.
 */
export function verifySessionSignature(token: string): boolean {
  if (!token || typeof token !== 'string') {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }

  const [rawToken, signature] = parts;
  if (!/^[a-f0-9]{64}$/i.test(rawToken) || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const secret = getJwtSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(rawToken).digest('hex');

  const sigBuf = Buffer.from(signature, 'hex');
  const expectedBuf = Buffer.from(expectedSig, 'hex');

  return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
}

/**
 * Validates a session token:
 * 1. Verifies `rawToken.signature` format and HMAC signature in constant time
 * 2. Checks database session table for active, unrevoked state
 * Fails closed on any database error.
 */
export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  if (!verifySessionSignature(token)) {
    return { valid: false };
  }

  try {
    const session = await db.query.adminSessions.findFirst({
      where: and(
        eq(adminSessions.session_token, token),
        gt(adminSessions.expires_at, new Date())
      ),
    });

    if (session) {
      return { valid: true, email: session.admin_email };
    }
  } catch (err) {
    console.error('[SESSION ERROR] DB session validation failed (failing closed):', err);
    return { valid: false };
  }

  return { valid: false };
}

/**
 * Revokes a session upon logout.
 */
export async function invalidateSession(token: string): Promise<boolean> {
  try {
    await db.delete(adminSessions).where(eq(adminSessions.session_token, token));
    return true;
  } catch (err) {
    console.error('[SESSION ERROR] Failed to invalidate session:', err);
    return false;
  }
}

/**
 * Revokes all sessions for an admin (e.g. after password change).
 */
export async function invalidateAllSessions(email: string): Promise<void> {
  try {
    await db.delete(adminSessions).where(eq(adminSessions.admin_email, email.toLowerCase()));
  } catch (err) {
    console.error('[SESSION ERROR] Failed to invalidate all sessions:', err);
  }
}
