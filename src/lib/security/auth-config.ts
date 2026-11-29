import crypto from 'crypto';

export const AUTH_CONFIG = {
  ADMIN_EMAIL: 'iamsaran.ai@gmail.com',
  COOKIE_NAME: 'portfolio_admin_token',
  SESSION_DURATION_DAYS: 7,
  SESSION_DURATION_MS: 7 * 24 * 60 * 60 * 1000,
  LOGIN_RATE_LIMIT_MAX: 5,
  LOGIN_ACCOUNT_RATE_LIMIT_MAX: 10,
  LOGIN_RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
} as const;

let ephemeralTestSecret: string | null = null;

export function getJwtSecret(): string {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (secret && secret.trim().length >= 32) {
    return secret;
  }

  if (!secret && process.env.NODE_ENV === 'test' && process.env.VITEST) {
    if (!ephemeralTestSecret) {
      ephemeralTestSecret = crypto.randomBytes(32).toString('hex');
    }
    return ephemeralTestSecret;
  }

  throw new Error('[CRITICAL SECURITY ERROR] ADMIN_JWT_SECRET must be set and at least 32 characters.');
}

export function isAuthorizedAdmin(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === AUTH_CONFIG.ADMIN_EMAIL.toLowerCase();
}
