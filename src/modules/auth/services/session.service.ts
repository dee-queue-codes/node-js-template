import { randomUUID } from 'crypto';
import { JwtTtl } from '../utils/jwt.util.js';
import { AuthCfg } from '../config/auth.config.js';

export type SessionCreateParams = {
    userId: string;
    device?: string;     // <-- optional
    ip?: string;         // <-- optional
    userAgent?: string;  // <-- optional
  };
  

export type SessionRecord = {
  sessionId: string;
  userId: string;
  createdAt: string;     // ISO
  expiresAt: string;     // ISO
  lastRotatedAt?: string;// ISO
  device?: string;
  ip?: string;
  userAgent?: string;
};

type RedisString = string | number;

export interface RedisLike {
  hset(key: string, data: Record<string, RedisString>): Promise<number>;
  hmget(key: string, ...fields: string[]): Promise<(string | null)[]>;
  hgetall(key: string): Promise<Record<string, string>>;
  del(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<number>;
  sadd(key: string, ...members: string[]): Promise<number>;
  srem(key: string, ...members: string[]): Promise<number>;
  smembers(key: string): Promise<string[]>;
  ttl(key: string): Promise<number>;
}

/**
 * Redis schema:
 *   session:{sid} -> hash {
 *     userId, device, ip, userAgent, createdAt, lastRotatedAt, expiresAt
 *   }  TTL = refresh TTL seconds
 *   user_sessions:{userId} -> Set(sid, sid, ...)
 */
export class SessionService {
  constructor(private redis: RedisLike) {}

  private sessionKey(sid: string) {
    return `session:${sid}`;
  }
  private userSessionsKey(userId: string) {
    return `user_sessions:${userId}`;
  }

  async create(params: SessionCreateParams): Promise<SessionRecord> {
    const sid = randomUUID();
    const now = new Date();
    const createdAt = now.toISOString();
    const expiresAt = new Date(now.getTime() + JwtTtl.refreshSeconds * 1000).toISOString();

    // Build without undefined fields (important with exactOptionalPropertyTypes)
    const record: SessionRecord = {
      sessionId: sid,
      userId: params.userId,
      createdAt,
      expiresAt,
      ...(params.device !== undefined ? { device: params.device } : {}),
      ...(params.ip !== undefined ? { ip: params.ip } : {}),
      ...(params.userAgent !== undefined ? { userAgent: params.userAgent } : {}),
    };

    // store hash + set TTL
    await this.redis.hset(this.sessionKey(sid), {
      sessionId: record.sessionId,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      lastRotatedAt: '',
      // for Redis storage you can coerce undefined to '' safely
      device: record.device ?? '',
      ip: record.ip ?? '',
      userAgent: record.userAgent ?? '',
    });
    await this.redis.expire(this.sessionKey(sid), JwtTtl.refreshSeconds);

    // add to user's set and enforce max concurrency
    await this.redis.sadd(this.userSessionsKey(params.userId), sid);
    await this.enforceMaxConcurrent(params.userId);

    return record;
  }

  async touchRotation(sid: string): Promise<void> {
    const key = this.sessionKey(sid);
    const nowIso = new Date().toISOString();
    await this.redis.hset(key, { lastRotatedAt: nowIso });
    // Refresh TTL to full refresh lifetime on rotation
    await this.redis.expire(key, JwtTtl.refreshSeconds);
  }

  async isActive(sid: string): Promise<boolean> {
    const ttl = await this.redis.ttl(this.sessionKey(sid));
    // ttl: -2 => key missing, -1 => no expire set. We only consider active if ttl > 0.
    return ttl > 0;
  }

  async get(sid: string): Promise<SessionRecord | null> {
    const data = await this.redis.hgetall(this.sessionKey(sid));
    if (!data || Object.keys(data).length === 0) return null;
  
    // Destructure so TS can narrow after guards
    const {
      sessionId,
      userId,
      createdAt,
      expiresAt,
      lastRotatedAt,
      device,
      ip,
      userAgent,
    } = data;
  
    // Required fields must exist (avoid assigning string | undefined to string)
    if (!sessionId || !userId || !createdAt || !expiresAt) return null;
  
    return {
      sessionId,
      userId,
      createdAt,
      expiresAt,
      // Optional fields: only include when present
      ...(lastRotatedAt ? { lastRotatedAt } : {}),
      ...(device ? { device } : {}),
      ...(ip ? { ip } : {}),
      ...(userAgent ? { userAgent } : {}),
    };
  }
  

  async revoke(sid: string): Promise<void> {
    const rec = await this.get(sid);
    await this.redis.del(this.sessionKey(sid));
    if (rec?.userId) {
      await this.redis.srem(this.userSessionsKey(rec.userId), sid);
    }
  }

  async revokeAll(userId: string): Promise<void> {
    const setKey = this.userSessionsKey(userId);
    const sids = await this.redis.smembers(setKey);
    if (sids.length) {
      await Promise.all(sids.map((sid) => this.redis.del(this.sessionKey(sid))));
      await this.redis.del(setKey);
    }
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const sids = await this.redis.smembers(this.userSessionsKey(userId));
    if (!sids.length) return [];
    const records = await Promise.all(sids.map((sid) => this.get(sid)));
    return records.filter((r): r is SessionRecord => !!r);
  }

  private async enforceMaxConcurrent(userId: string): Promise<void> {
    const limit = AuthCfg.maxSessions;
    const sids = await this.redis.smembers(this.userSessionsKey(userId));
    if (sids.length <= limit) return;

    // Sort sessions by createdAt (oldest first), revoke extras.
    const records = await Promise.all(sids.map((sid) => this.get(sid)));
    const existing = records.filter((r): r is SessionRecord => !!r);
    existing.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    const toRemove = existing.slice(0, Math.max(0, existing.length - limit));
    await Promise.all(toRemove.map(r => this.revoke(r.sessionId)));
  }
}
