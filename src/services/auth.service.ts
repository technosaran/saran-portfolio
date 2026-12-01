import { adminRepository } from '@/repositories/admin.repository';
import { verifyPassword, hashPassword } from '@/lib/auth/password';
import { createSession, validateSession, invalidateSession, invalidateAllSessions } from '@/lib/auth/session';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { AUTH_CONFIG, isAuthorizedAdmin } from '@/lib/security/auth-config';

export class AuthService {
  async authenticate(
    email: string,
    password: string,
    ipAddress?: string | null,
    userAgent?: string | null
  ): Promise<{ success: boolean; token?: string; error?: string; status: number }> {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Distributed rate limiting check (per IP+email AND global per-account)
    const ipRateLimit = await checkDistributedRateLimit({
      key: `login:ip:${ipAddress || 'unknown'}:${normalizedEmail}`,
      max: AUTH_CONFIG.LOGIN_RATE_LIMIT_MAX,
      windowMs: AUTH_CONFIG.LOGIN_RATE_LIMIT_WINDOW_MS,
    });

    if (!ipRateLimit.success) {
      return {
        success: false,
        error: `Too many failed login attempts. Please wait ${ipRateLimit.resetInSeconds} seconds before trying again.`,
        status: 429,
      };
    }

    const accountRateLimit = await checkDistributedRateLimit({
      key: `login:account:${normalizedEmail}`,
      max: AUTH_CONFIG.LOGIN_ACCOUNT_RATE_LIMIT_MAX,
      windowMs: AUTH_CONFIG.LOGIN_RATE_LIMIT_WINDOW_MS,
    });

    if (!accountRateLimit.success) {
      return {
        success: false,
        error: `Too many failed login attempts. Please wait ${accountRateLimit.resetInSeconds} seconds before trying again.`,
        status: 429,
      };
    }

    const invalidCredentials = {
      success: false,
      error: 'Invalid email or password.',
      status: 401,
    };

    // 2. Strict authorization check (uniform error prevents email enumeration)
    if (!isAuthorizedAdmin(normalizedEmail)) {
      return invalidCredentials;
    }

    // 3. User lookup
    const user = await adminRepository.findByEmail(normalizedEmail);
    if (!user) {
      return invalidCredentials;
    }

    // 4. Constant-time password verification
    const { valid } = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return invalidCredentials;
    }

    // 5. Create database-backed session
    const token = await createSession(normalizedEmail, userAgent, ipAddress);

    return {
      success: true,
      token,
      status: 200,
    };
  }

  async verifyCurrentPassword(email: string, currentPassword: string): Promise<boolean> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdmin(normalizedEmail) || !currentPassword) {
      return false;
    }

    const user = await adminRepository.findByEmail(normalizedEmail);
    if (!user) {
      return false;
    }

    const { valid } = await verifyPassword(currentPassword, user.password_hash);
    return valid;
  }

  async verifySession(token?: string | null): Promise<{ valid: boolean; email?: string }> {
    if (!token) return { valid: false };
    return validateSession(token);
  }

  async logout(token?: string | null): Promise<boolean> {
    if (!token) return true;
    return invalidateSession(token);
  }

  async changePassword(email: string, newPassword: string): Promise<boolean> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdmin(normalizedEmail)) {
      throw new Error('Access Denied: Unauthorized admin email');
    }

    const newHash = await hashPassword(newPassword);
    const updated = await adminRepository.updatePasswordHash(normalizedEmail, newHash);

    if (updated) {
      // Invalidate existing sessions on password change and fail loudly if revocation fails
      const revoked = await invalidateAllSessions(normalizedEmail);
      if (!revoked) {
        throw new Error('Password updated but active session revocation failed');
      }
    }

    return updated;
  }
}

export const authService = new AuthService();
