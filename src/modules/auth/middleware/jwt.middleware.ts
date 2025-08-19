import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.util.js';

export type AuthUser = {
    userId: string;
    roles?: string[];
    sid: string; // session id
};

export type AuthenticatedRequest = Request & { auth?: AuthUser };

export function jwtAuth(): (req: Request, res: Response, next: NextFunction) => void {
    return (req, res, next) => {
        try {
            const header = req.header('authorization') || req.header('Authorization');
            if (!header?.startsWith('Bearer ')) {
                return res.status(401).json({ success: false, error: { code: 'AUTH_UNAUTHORIZED', message: 'Missing Bearer token' } });
            }
            const token = header.substring('Bearer '.length);
            const claims = verifyAccessToken(token);
            const authUser: AuthUser = {
                userId: claims.sub,
                sid: claims.sid,
                ...(claims.roles !== undefined ? { roles: claims.roles } : {}),
            };
            (req as AuthenticatedRequest).auth = authUser;

            next();
        } catch (err: any) {
            return res.status(401).json({ success: false, error: { code: 'AUTH_UNAUTHORIZED', message: err?.message ?? 'Invalid token' } });
        }
    };
}
