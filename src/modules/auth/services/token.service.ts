import { signAccessToken, signRefreshToken, verifyRefreshToken, JwtTtl } from '../utils/jwt.util.js';
import { SessionService, type SessionCreateParams, type SessionRecord } from './session.service.js';

export class TokenService {
  constructor(private sessions: SessionService) {}

  async issueForLogin(params: SessionCreateParams & {
    roles?: string[];
    permsVer?: number;
  }): Promise<{
    tokens: { accessToken: string; refreshToken: string; accessExpiresIn: number; refreshExpiresIn: number };
    session: SessionRecord;
  }> {
    // Build session create params without undefineds
    const sessionParams: SessionCreateParams = {
      userId: params.userId,
      ...(params.device !== undefined ? { device: params.device } : {}),
      ...(params.ip !== undefined ? { ip: params.ip } : {}),
      ...(params.userAgent !== undefined ? { userAgent: params.userAgent } : {}),
    };

    const session = await this.sessions.create(sessionParams);

    // Build access payload without undefineds
    const accessPayload: Omit<Parameters<typeof signAccessToken>[0], 'iat' | 'exp'> = {
      sub: params.userId,
      sid: session.sessionId,
      ...(params.roles !== undefined ? { roles: params.roles } : {}),
      ...(params.permsVer !== undefined ? { permsVer: params.permsVer } : {}),
    };

    const accessToken = signAccessToken(accessPayload);
    const refreshToken = signRefreshToken({ sub: params.userId, sid: session.sessionId });

    return {
      tokens: {
        accessToken,
        refreshToken,
        accessExpiresIn: JwtTtl.accessSeconds,
        refreshExpiresIn: JwtTtl.refreshSeconds,
      },
      session,
    };
  }

  async rotateRefreshToken(refreshToken: string, roles?: string[], permsVer?: number) {
    const claims = verifyRefreshToken(refreshToken);

    const active = await this.sessions.isActive(claims.sid);
    if (!active) {
      throw new Error('AUTH_TOKEN_REVOKED');
    }

    await this.sessions.touchRotation(claims.sid);

    const accessPayload: Omit<Parameters<typeof signAccessToken>[0], 'iat' | 'exp'> = {
      sub: claims.sub,
      sid: claims.sid,
      ...(roles !== undefined ? { roles } : {}),
      ...(permsVer !== undefined ? { permsVer } : {}),
    };

    const newAccess = signAccessToken(accessPayload);
    const newRefresh = signRefreshToken({ sub: claims.sub, sid: claims.sid });

    return {
      accessToken: newAccess,
      refreshToken: newRefresh,
      accessExpiresIn: JwtTtl.accessSeconds,
      refreshExpiresIn: JwtTtl.refreshSeconds,
      sessionId: claims.sid,
      userId: claims.sub,
    };
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.sessions.revoke(sessionId);
  }

  async revokeAll(userId: string): Promise<void> {
    await this.sessions.revokeAll(userId);
  }
}
