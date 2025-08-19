import type { Request, Response, NextFunction } from 'express';
import type { SessionService } from '../services/session.service.js';
import type { AuthenticatedRequest } from './jwt.middleware.js';

export function sessionGuard(sessions: SessionService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const auth = (req as AuthenticatedRequest).auth;
    if (!auth?.sid) {
      return res.status(401).json({ success: false, error: { code: 'AUTH_UNAUTHORIZED', message: 'Missing session' } });
    }
    const active = await sessions.isActive(auth.sid);
    if (!active) {
      return res.status(401).json({ success: false, error: { code: 'AUTH_TOKEN_REVOKED', message: 'Session revoked' } });
    }
    return next();
  };
}

