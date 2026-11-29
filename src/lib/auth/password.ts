import crypto from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(
  crypto.scrypt as (
    password: crypto.BinaryLike,
    salt: crypto.BinaryLike,
    keylen: number,
    options: crypto.ScryptOptions,
    callback: (err: Error | null, derivedKey: Buffer) => void
  ) => void
);

const MAX_PASSWORD_LENGTH = 128;

const SCRYPT_PARAMS = {
  cost: 16384,
  blockSize: 8,
  parallelization: 1,
  keyLength: 64,
  maxmem: 32 * 1024 * 1024,
} as const;

interface ParsedScryptParams {
  cost: number;
  blockSize: number;
  parallelization: number;
}

function parseScryptParams(paramStr: string): ParsedScryptParams | null {
  const entries = paramStr.split(',');
  if (entries.length !== 3) return null;

  const parsed: Record<string, number> = {};
  for (const entry of entries) {
    const [key, val, ...extra] = entry.split('=');
    if (!key || !val || extra.length > 0 || !/^\d+$/.test(val)) {
      return null;
    }
    if (key in parsed) return null;
    parsed[key] = Number(val);
  }

  const cost = parsed.N;
  const blockSize = parsed.r;
  const parallelization = parsed.p;

  const isPowerOfTwo = Number.isInteger(cost) && cost >= 1024 && cost <= 65536 && (cost & (cost - 1)) === 0;
  const isValidBlockSize = Number.isInteger(blockSize) && blockSize >= 1 && blockSize <= 16;
  const isValidParallelization =
    Number.isInteger(parallelization) && parallelization >= 1 && parallelization <= 8;

  if (!isPowerOfTwo || !isValidBlockSize || !isValidParallelization) {
    return null;
  }

  return { cost, blockSize, parallelization };
}

/**
 * Modern password hashing using async Node.js crypto.scrypt with cryptographically random salt.
 * Produces format: `scrypt$N=16384,r=8,p=1$hexSalt$hexDerivedKey`
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || typeof password !== 'string') {
    throw new Error('Password is required');
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new Error(`Password must not exceed ${MAX_PASSWORD_LENGTH} characters`);
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scryptAsync(password, salt, SCRYPT_PARAMS.keyLength, {
    cost: SCRYPT_PARAMS.cost,
    blockSize: SCRYPT_PARAMS.blockSize,
    parallelization: SCRYPT_PARAMS.parallelization,
    maxmem: SCRYPT_PARAMS.maxmem,
  });

  return `scrypt$N=${SCRYPT_PARAMS.cost},r=${SCRYPT_PARAMS.blockSize},p=${SCRYPT_PARAMS.parallelization}$${salt}$${derivedKey.toString('hex')}`;
}

/**
 * Verify password against stored Scrypt hash in constant time.
 * Returns `{ valid: boolean, needsRehash: boolean }`.
 */
export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (!password || !storedHash || typeof password !== 'string' || typeof storedHash !== 'string') {
    return { valid: false, needsRehash: false };
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return { valid: false, needsRehash: false };
  }

  if (!storedHash.startsWith('scrypt$')) {
    return { valid: false, needsRehash: false };
  }

  const parts = storedHash.split('$');
  if (parts.length !== 4) {
    return { valid: false, needsRehash: false };
  }

  const [, paramStr, salt, keyHex] = parts;
  const params = parseScryptParams(paramStr);
  if (!params || !salt || salt.length < 16 || !keyHex || !/^[a-f0-9]+$/i.test(keyHex) || keyHex.length % 2 !== 0) {
    return { valid: false, needsRehash: false };
  }

  const storedBuf = Buffer.from(keyHex, 'hex');
  if (storedBuf.length !== SCRYPT_PARAMS.keyLength) {
    return { valid: false, needsRehash: false };
  }

  try {
    const requiredMaxmem = Math.max(SCRYPT_PARAMS.maxmem, 256 * params.cost * params.blockSize);
    const derivedKey = await scryptAsync(password, salt, SCRYPT_PARAMS.keyLength, {
      cost: params.cost,
      blockSize: params.blockSize,
      parallelization: params.parallelization,
      maxmem: requiredMaxmem,
    });

    if (derivedKey.length !== storedBuf.length) {
      return { valid: false, needsRehash: false };
    }

    const valid = crypto.timingSafeEqual(derivedKey, storedBuf);
    return { valid, needsRehash: false };
  } catch {
    return { valid: false, needsRehash: false };
  }
}
