import type { Request, Response, NextFunction } from 'express';
import type { RbacService } from '../services/rbac.service.js';
import type { AuthenticatedRequest } from './jwt.middleware.js';

export function rbac(requiredPermission: string, rbacService: RbacService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const auth = (req as AuthenticatedRequest).auth;
    if (!auth?.userId) {
      return res.status(401).json({ success: false, error: { code: 'AUTH_UNAUTHORIZED', message: 'No user' } });
    }
    const ok = await rbacService.hasPermission(auth.userId, requiredPermission);
    if (!ok) {
      return res.status(403).json({ success: false, error: { code: 'AUTH_FORBIDDEN', message: 'Insufficient permissions' } });
    }
    return next();
  };
}
