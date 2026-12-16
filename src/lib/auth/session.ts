import crypto from 'crypto';
import { db, adminSessions } from '@/lib/db';
import { eq, and, gt, lte, or } from 'drizzle-orm';
import { AUTH_CONFIG } from '@/lib/security/auth-config';
import { signSessionToken, verifySessionSignature } from '@/lib/auth/token';

export { signSessionToken, verifySessionSignature };

/**
 * Computes a deterministic SHA-256 hex digest of a signed session token.
 * Only the hash is stored in PostgreSQL so leaked DB rows cannot be replayed as cookies.
 */
export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Creates a new database-backed session token (persisting only its SHA-256 hash).
 * Throws if the session cannot be persisted so unpersisted tokens are never issued.
 */
export async function createSession(
  email: string,
  userAgent?: string | null,
  ipAddress?: string | null
): Promise<string> {
  const token = signSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + AUTH_CONFIG.SESSION_DURATION_MS);

  try {
    await db.insert(adminSessions).values({
      session_token: tokenHash,
      admin_email: email.trim().toLowerCase(),
      expires_at: expiresAt,
      user_agent: userAgent?.slice(0, 500) || null,
      ip_address: ipAddress?.slice(0, 100) || null,
    });
    // Opportunistically purge expired sessions without blocking login
    void Promise.resolve(
      db.delete(adminSessions).where(lte(adminSessions.expires_at, new Date()))
    ).catch(() => {});
  } catch (err) {
    console.error('[SESSION ERROR] Failed to record session in database:', err);
    throw new Error('Failed to persist admin session');
  }

  return token;
}

/**
 * Validates a session token:
 * 1. Verifies `rawToken.signature` format and HMAC signature in constant time
 * 2. Checks database session table for active, unrevoked hashed token (with legacy raw-token compatibility)
 * Fails closed on any database error.
 */
export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  if (!verifySessionSignature(token)) {
    return { valid: false };
  }

  const tokenHash = hashSessionToken(token);

  try {
    const session = await db.query.adminSessions.findFirst({
      where: and(
        or(
          eq(adminSessions.session_token, tokenHash),
          eq(adminSessions.session_token, token)
        ),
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
 * Revokes a session upon logout (matches hashed or legacy raw token).
 */
export async function invalidateSession(token: string): Promise<boolean> {
  const tokenHash = hashSessionToken(token);
  try {
    await db
      .delete(adminSessions)
      .where(
        or(
          eq(adminSessions.session_token, tokenHash),
          eq(adminSessions.session_token, token)
        )
      );
    return true;
  } catch (err) {
    console.error('[SESSION ERROR] Failed to invalidate session:', err);
    return false;
  }
}

/**
 * Revokes all sessions for an admin (e.g. after password change).
 * Returns `false` if revocation fails so callers never silently assume revocation succeeded.
 */
export async function invalidateAllSessions(email: string): Promise<boolean> {
  try {
    await db.delete(adminSessions).where(eq(adminSessions.admin_email, email.trim().toLowerCase()));
    return true;
  } catch (err) {
    console.error('[SESSION ERROR] Failed to invalidate all sessions:', err);
    return false;
  }
}
