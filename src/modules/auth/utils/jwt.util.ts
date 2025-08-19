import jwt from 'jsonwebtoken';
import { AuthCfg } from '../config/auth.config.js';
import type { AccessTokenClaims, RefreshTokenClaims } from '../types/auth.types.js';

/** "15m" | "7d" → seconds */
function ttlToSeconds(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) throw new Error(`Invalid TTL format: ${ttl}`);

  // After the null check, assert captures are defined
  const [, numStr, unit] = match;
  const n = parseInt(numStr!, 10);

  switch (unit!) {
    case 's': return n;
    case 'm': return n * 60;
    case 'h': return n * 3600;
    case 'd': return n * 86400;
    default: throw new Error(`Unsupported TTL unit: ${unit}`);
  }
}

const ACCESS_EXPIRES_IN_S = ttlToSeconds(AuthCfg.accessTtl);
const REFRESH_EXPIRES_IN_S = ttlToSeconds(AuthCfg.refreshTtl);

/**
 * Sign an access token. Provide minimal payload: { sub, sid, roles?, permsVer? }.
 */
export function signAccessToken(payload: Omit<AccessTokenClaims, 'iat' | 'exp'>): string {
  const options: jwt.SignOptions = {
    algorithm: 'HS256',
    issuer: AuthCfg.issuer,
    audience: AuthCfg.audience,
    expiresIn: ACCESS_EXPIRES_IN_S,
  };
  return jwt.sign(payload, AuthCfg.accessSecret, options);
}

/**
 * Sign a refresh token bound to the same session id (sid).
 * Optionally include a rotation id "rot".
 */
export function signRefreshToken(payload: Omit<RefreshTokenClaims, 'iat' | 'exp'>): string {
  const options: jwt.SignOptions = {
    algorithm: 'HS256',
    issuer: AuthCfg.issuer,
    audience: AuthCfg.audience,
    expiresIn: REFRESH_EXPIRES_IN_S,
  };
  return jwt.sign(payload, AuthCfg.refreshSecret, options);
}

/**
 * Verify an access token and return claims.
 * Throws on invalid/expired token.
 */
export function verifyAccessToken(token: string): AccessTokenClaims {
  const options: jwt.VerifyOptions = {
    algorithms: ['HS256'],
    issuer: AuthCfg.issuer,
    audience: AuthCfg.audience,
    clockTolerance: 5,
  };
  return jwt.verify(token, AuthCfg.accessSecret, options) as AccessTokenClaims;
}

/**
 * Verify a refresh token and return claims.
 */
export function verifyRefreshToken(token: string): RefreshTokenClaims {
  const options: jwt.VerifyOptions = {
    algorithms: ['HS256'],
    issuer: AuthCfg.issuer,
    audience: AuthCfg.audience,
    clockTolerance: 5,
  };
  return jwt.verify(token, AuthCfg.refreshSecret, options) as RefreshTokenClaims;
}

/** Decode without validation (for debugging/logging only). */
export function decodeToken(token: string): unknown {
  return jwt.decode(token);
}

/** Expose TTLs (seconds) for downstream helpers. */
export const JwtTtl = {
  accessSeconds: ACCESS_EXPIRES_IN_S,
  refreshSeconds: REFRESH_EXPIRES_IN_S,
};
