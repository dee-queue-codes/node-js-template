// ESM + NodeNext compatible
import { z } from 'zod';

/**
 * Centralized, validated configuration for the Auth module.
 * Load dotenv in your app bootstrap (e.g., src/app.ts) before importing this file.
 *
 * Intent: Portable across projects — no project-specific imports.
 */

const ttlLike = z.string().regex(/^\d+[smhd]$/, 'Use formats like 15m, 1h, 7d');

export const AuthConfigSchema = z.object({
  // Required secrets
  JWT_ACCESS_SECRET: z.string().min(24, 'JWT_ACCESS_SECRET must be set'),
  JWT_REFRESH_SECRET: z.string().min(24, 'JWT_REFRESH_SECRET must be set'),

  // Token TTLs
  JWT_ACCESS_TTL: ttlLike.default('15m'),
  JWT_REFRESH_TTL: ttlLike.default('7d'),

  // Session / rotation
  SESSION_MAX_CONCURRENT: z.coerce.number().int().positive().default(10),
  REFRESH_ROTATION_STRICT: z.coerce.boolean().default(true),

  // Rate-limit knobs (auth endpoints)
  RATE_LIMIT_LOGIN_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_LOGIN_MAX: z.coerce.number().int().positive().default(10),

  // Lockout policy
  LOCKOUT_MAX_FAILED_ATTEMPTS: z.coerce.number().int().nonnegative().default(5),
  LOCKOUT_COOLDOWN_MS: z.coerce.number().int().nonnegative().default(15 * 60_000),

  // Hashing config (argon2/bcrypt params live in password util; expose rounds here if bcrypt)
  PASSWORD_HASH_ROUNDS: z.coerce.number().int().positive().default(10),

  // OAuth (placeholders; keep optional and per-provider)
  OAUTH_GOOGLE_CLIENT_ID: z.string().optional(),
  OAUTH_GOOGLE_CLIENT_SECRET: z.string().optional(),
  OAUTH_GOOGLE_REDIRECT_URI: z.string().url().optional(),

  OAUTH_FACEBOOK_CLIENT_ID: z.string().optional(),
  OAUTH_FACEBOOK_CLIENT_SECRET: z.string().optional(),
  OAUTH_FACEBOOK_REDIRECT_URI: z.string().url().optional(),

  // Token audience/issuer (good defaults for portability)
  JWT_ISSUER: z.string().default('auth.module'),
  JWT_AUDIENCE: z.string().default('api'),
});

export type AuthConfig = z.infer<typeof AuthConfigSchema>;

let _authConfig: AuthConfig | null = null;

export function loadAuthConfig(env: NodeJS.ProcessEnv = process.env): AuthConfig {
  if (_authConfig) return _authConfig;
  const parsed = AuthConfigSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Auth config error: ${issues}`);
    // Intentionally throw at startup to fail-fast on misconfigurations
  }
  _authConfig = parsed.data;
  return _authConfig;
}

/**
 * Helper getters (optional sugar).
 * These avoid leaking the whole config object everywhere.
 */
export const AuthCfg = {
  get accessSecret() { return loadAuthConfig().JWT_ACCESS_SECRET; },
  get refreshSecret() { return loadAuthConfig().JWT_REFRESH_SECRET; },
  get accessTtl() { return loadAuthConfig().JWT_ACCESS_TTL; },
  get refreshTtl() { return loadAuthConfig().JWT_REFRESH_TTL; },
  get issuer() { return loadAuthConfig().JWT_ISSUER; },
  get audience() { return loadAuthConfig().JWT_AUDIENCE; },
  get maxSessions() { return loadAuthConfig().SESSION_MAX_CONCURRENT; },
  get strictRotation() { return loadAuthConfig().REFRESH_ROTATION_STRICT; },
  get loginWindowMs() { return loadAuthConfig().RATE_LIMIT_LOGIN_WINDOW_MS; },
  get loginMax() { return loadAuthConfig().RATE_LIMIT_LOGIN_MAX; },
  get lockoutMaxAttempts() { return loadAuthConfig().LOCKOUT_MAX_FAILED_ATTEMPTS; },
  get lockoutCooldownMs() { return loadAuthConfig().LOCKOUT_COOLDOWN_MS; },
  get bcryptRounds() { return loadAuthConfig().PASSWORD_HASH_ROUNDS; },
};
