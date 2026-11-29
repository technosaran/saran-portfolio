import crypto from 'crypto';
import { getJwtSecret } from '@/lib/security/auth-config';

/**
 * Generates a random 32-byte token signed with HMAC-SHA256 using `ADMIN_JWT_SECRET`.
 * Kept isolated from database modules so `src/proxy.ts` can verify signatures without loading `pg`.
 */
export function signSessionToken(): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const secret = getJwtSecret();
  const signature = crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
  return `${rawToken}.${signature}`;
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
