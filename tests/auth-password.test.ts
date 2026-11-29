import { describe, it, expect } from 'vitest';
import crypto from 'crypto';
import { hashPassword, verifyPassword } from '../src/lib/auth/password';

describe('Password Security and Hashing', () => {
  it('hashes passwords using Scrypt format with random salt', async () => {
    const pwd = 'CorrectHorseBatteryStaple2026!';
    const hash = await hashPassword(pwd);

    expect(hash.startsWith('scrypt$N=16384,r=8,p=1$')).toBe(true);

    // Salting check: hashing same password twice yields different hashes
    const hash2 = await hashPassword(pwd);
    expect(hash).not.toBe(hash2);
  });

  it('verifies valid password against modern Scrypt hash', async () => {
    const pwd = 'SuperSecretAdminPassword#99';
    const hash = await hashPassword(pwd);

    const checkValid = await verifyPassword(pwd, hash);
    expect(checkValid.valid).toBe(true);
    expect(checkValid.needsRehash).toBe(false);

    const checkInvalid = await verifyPassword('WrongPassword', hash);
    expect(checkInvalid.valid).toBe(false);
  });

  it('rejects unsalted legacy SHA-256 hashes', async () => {
    const pwd = 'LegacyPassword2025';
    const legacyHash = crypto.createHash('sha256').update(pwd).digest('hex');

    const checkLegacy = await verifyPassword(pwd, legacyHash);
    expect(checkLegacy.valid).toBe(false);
    expect(checkLegacy.needsRehash).toBe(false);

    const checkWrong = await verifyPassword('Incorrect', legacyHash);
    expect(checkWrong.valid).toBe(false);
    expect(checkWrong.needsRehash).toBe(false);
  });

  it('parses custom scrypt parameters from stored hash (e.g. N=8192,r=8,p=1)', async () => {
    const pwd = 'CustomParamsPassword#42';
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(pwd, salt, 64, { cost: 8192, blockSize: 8, parallelization: 1 });
    const customHash = `scrypt$N=8192,r=8,p=1$${salt}$${derived.toString('hex')}`;

    const checkValid = await verifyPassword(pwd, customHash);
    expect(checkValid).toEqual({ valid: true, needsRehash: false });

    const checkWrong = await verifyPassword('WrongPassword', customHash);
    expect(checkWrong).toEqual({ valid: false, needsRehash: false });
  });

  it('rejects out-of-bounds scrypt parameters and short salts', async () => {
    const pwd = 'ValidPassword123!';
    const validSalt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(pwd, validSalt, 64, { cost: 16384, blockSize: 8, parallelization: 1 });
    const hexKey = derived.toString('hex');

    const nonPowerOfTwo = await verifyPassword(pwd, `scrypt$N=3000,r=8,p=1$${validSalt}$${hexKey}`);
    expect(nonPowerOfTwo).toEqual({ valid: false, needsRehash: false });

    const excessiveCost = await verifyPassword(pwd, `scrypt$N=131072,r=8,p=1$${validSalt}$${hexKey}`);
    expect(excessiveCost).toEqual({ valid: false, needsRehash: false });

    const shortSalt = await verifyPassword(pwd, `scrypt$N=16384,r=8,p=1$short$${hexKey}`);
    expect(shortSalt).toEqual({ valid: false, needsRehash: false });
  });

  it('rejects passwords longer than 128 characters in hashPassword and verifyPassword', async () => {
    const validHash = await hashPassword('NormalPassword123!');
    const overlong = 'a'.repeat(129);

    await expect(hashPassword(overlong)).rejects.toThrow(/128/);

    const verifyOverlong = await verifyPassword(overlong, validHash);
    expect(verifyOverlong).toEqual({ valid: false, needsRehash: false });
  });
});
