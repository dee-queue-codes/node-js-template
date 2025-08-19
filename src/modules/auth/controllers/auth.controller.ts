// src/modules/auth/controllers/auth.controller.ts
import type { Request, Response } from 'express';
import type { AuthService } from '../services/auth.service.js';
import type { AuthenticatedRequest } from '../middleware/jwt.middleware.js';
import { verifyRefreshToken } from '../utils/jwt.util.js';

type RefreshOut = {
  accessToken: string;
  refreshToken: string;
  accessExpiresIn: number;
  refreshExpiresIn: number;
  sessionId?: string;
  userId?: string;
};

export class AuthController {
  constructor(private auth: AuthService) {}

  login = async (req: Request, res: Response) => {
    try {
      const { email, password, device } = req.body ?? {};
      const ua = req.get('user-agent') ?? undefined;

      const ctx = {
        ...(req.ip ? { ip: req.ip } : {}),
        ...(ua ? { userAgent: ua } : {}),
        ...(device !== undefined ? { device } : {}),
      } as { ip?: string; userAgent?: string; device?: string };

      const result = await this.auth.login({ email, password }, ctx);
      return res.json({ success: true, data: result });
    } catch (err: any) {
      return res
        .status(401)
        .json({
          success: false,
          error: {
            code: err?.message ?? 'AUTH_INVALID_CREDENTIALS',
            message: 'Login failed',
          },
        });
    }
  };

  register = async (req: Request, res: Response) => {
    try {
      const me = await this.auth.register(req.body);
      return res.status(201).json({ success: true, data: me });
    } catch (err: any) {
      return res
        .status(400)
        .json({
          success: false,
          error: { code: 'AUTH_REGISTER_FAILED', message: err?.message ?? 'Register failed' },
        });
    }
  };

  refresh = async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body as { refreshToken?: string };
      if (!refreshToken) {
        return res
          .status(400)
          .json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'refreshToken is required' } });
      }

      // Decode & validate refresh token to get userId (sub)
      const claims = verifyRefreshToken(refreshToken);
      const userId = claims.sub;

      // Service returns a flat shape
      const out = await this.auth.refresh(refreshToken, userId);
      // out: { accessToken, refreshToken, accessExpiresIn, refreshExpiresIn, sessionId, userId }

      return res.json({
        success: true,
        data: {
          tokens: {
            accessToken: out.accessToken,
            refreshToken: out.refreshToken,
            accessExpiresIn: out.accessExpiresIn,
            refreshExpiresIn: out.refreshExpiresIn,
          },
          session:
            out.sessionId || out.userId
              ? { sessionId: out.sessionId, userId: out.userId }
              : null,
          me: null, // (optional) include a user summary if your service returns it
        },
      });
    } catch (err: any) {
      const message = err?.message ?? 'Refresh failed';
      return res.status(401).json({ success: false, error: { code: 'AUTH_REFRESH_FAILED', message } });
    }
  };

  me = async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthenticatedRequest;
      const me = await this.auth.me(authReq.auth!.userId);
      return res.json({ success: true, data: me });
    } catch (err: any) {
      return res
        .status(404)
        .json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
    }
  };

  logout = async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
      await this.auth.logout(authReq.auth!.sid, authReq.auth!.userId);
      return res.json({ success: true, data: { ok: true } });
    } catch (err: any) {
      return res
        .status(400)
        .json({ success: false, error: { code: 'AUTH_LOGOUT_FAILED', message: err?.message ?? 'Logout failed' } });
    }
  };

  logoutAll = async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
      await this.auth.logoutAll(authReq.auth!.userId);
      return res.json({ success: true, data: { ok: true } });
    } catch (err: any) {
      return res
        .status(400)
        .json({
          success: false,
          error: { code: 'AUTH_LOGOUT_FAILED', message: err?.message ?? 'Logout all failed' },
        });
    }
  };
}
