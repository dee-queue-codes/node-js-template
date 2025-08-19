import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { AuthCfg } from '../config/auth.config.js';

/**
 * Hash a plaintext password using bcrypt.
 * Uses PASSWORD_HASH_ROUNDS from config (default 10 in our schema).
 */
export async function hashPassword(plaintext: string): Promise<string> {
  if (!plaintext || plaintext.length < 8) {
    throw new Error('Password must be at least 8 characters long');
  }
  const salt = await bcrypt.genSalt(AuthCfg.bcryptRounds);
  return bcrypt.hash(plaintext, salt);
}

/**
 * Verify a plaintext password against a stored bcrypt hash.
 */
export async function verifyPassword(plaintext: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  try {
    return await bcrypt.compare(plaintext, hash);
  } catch {
    return false;
  }
}

/**
 * Generate a random opaque token (e.g., for password reset).
 * Not a JWT — just a random string.
 */
export function generateOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}
