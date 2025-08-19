import { Router } from 'express';
import type { DataSource } from 'typeorm';
import { SessionService } from '../services/session.service.js';
import { TokenService } from '../services/token.service.js';
import { AuthService } from '../services/auth.service.js';
import { RbacService } from '../services/rbac.service.js';
import { jwtAuth } from '../middleware/jwt.middleware.js';
import { sessionGuard } from '../middleware/session.middleware.js';
import { makeRbacRouter } from './rbac.routes.js';
import { PasswordController } from '../controllers/password.controller.js';
import { AuthController } from '../controllers/auth.controller.js';

export function buildAuthRouter(ds: DataSource, redis: any) {
  const router = Router();

  // services
  const sessions = new SessionService(redis);
  const tokens = new TokenService(sessions);
  const rbacService = new RbacService(ds);
  const authService = new AuthService(ds, rbacService, sessions, tokens);

  // controllers
  const ctl = new AuthController(authService);
  const pwd = new PasswordController(authService);

  // public
  router.post('/login', ctl.login);
  router.post('/register', ctl.register);
  router.post('/refresh', ctl.refresh);

  // protected
  router.get('/me', jwtAuth(), sessionGuard(sessions), ctl.me);
  router.post('/logout', jwtAuth(), sessionGuard(sessions), ctl.logout);
  router.post('/logout-all', jwtAuth(), sessionGuard(sessions), ctl.logoutAll);

  // RBAC endpoints (same router under two prefixes if you want both)
  const rbacRouter = makeRbacRouter(ds, redis);
  router.use('/rbac', rbacRouter);

  // password reset & email verification
  router.post('/forgot-password', pwd.forgot);                                   // public
  router.post('/reset-password',  pwd.reset);                                    // public with token
  router.post('/send-verification', jwtAuth(), sessionGuard(sessions), pwd.sendVerification); // protected
  router.post('/verify-email', pwd.verifyEmail);                                 // public with token

  return router;
}
