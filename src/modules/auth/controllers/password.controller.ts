import type { Request, Response } from 'express';
import type { AuthService } from '../services/auth.service.js';
import type { AuthenticatedRequest } from '../middleware/jwt.middleware.js';

export class PasswordController {
  constructor(private auth: AuthService) {}

  forgot = async (req: Request, res: Response) => {
    try {
      const { email } = req.body ?? {};
      if (!email) {
        return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'email is required' } });
      }
      await this.auth.forgotPassword(email);
      return res.json({ success: true, data: { ok: true } });
    } catch (err: any) {
      // still return success to avoid enumeration
      return res.json({ success: true, data: { ok: true } });
    }
  };

  reset = async (req: Request, res: Response) => {
    try {
      const { token, newPassword } = req.body ?? {};
      if (!token || !newPassword) {
        return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'token and newPassword are required' } });
      }
      await this.auth.resetPassword(token, newPassword);
      return res.json({ success: true, data: { ok: true } });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_RESET_FAILED', message: err?.message ?? 'Reset failed' } });
    }
  };

  sendVerification = async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthenticatedRequest;
      await this.auth.sendVerification(authReq.auth!.userId);
      return res.json({ success: true, data: { ok: true } });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_VERIFY_SEND_FAILED', message: err?.message ?? 'Send verification failed' } });
    }
  };

  verifyEmail = async (req: Request, res: Response) => {
    try {
      const { token } = req.body ?? {};
      if (!token) {
        return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'token is required' } });
      }
      await this.auth.verifyEmail(token);
      return res.json({ success: true, data: { ok: true } });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_VERIFY_FAILED', message: err?.message ?? 'Verify failed' } });
    }
  };
}
