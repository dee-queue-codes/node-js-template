import { Router } from 'express';
import type { DataSource } from 'typeorm';
import { RbacService } from '../services/rbac.service.js';
import { RbacController } from '../controllers/rbac.controller.js';
import { RbacAdminController } from '../controllers/rbac.admin.controller.js';

import { jwtAuth } from '../middleware/jwt.middleware.js';
import { rbac } from '../middleware/rbac.middleware.js';
import { sessionGuard } from '../middleware/session.middleware.js';

import type { RedisLike } from '../services/session.service.js';
import { SessionService } from '../services/session.service.js';

export const makeRbacRouter = (ds: DataSource, redis: RedisLike) => {
  const router = Router();

  const rbacService = new RbacService(ds);
  const sessions = new SessionService(redis);
  const c = new RbacController(rbacService);
  const admin = new RbacAdminController(rbacService);

  // Public admin ping requires permission (acts as a sample protected route)
  router.get('/admin/ping', jwtAuth(), sessionGuard(sessions), rbac('users:manage', rbacService), c.adminPing);

  // Manage roles & permissions (creator endpoints)
  router.post('/roles',        jwtAuth(), sessionGuard(sessions), rbac('users:manage', rbacService), c.createRole);
  router.post('/permissions',  jwtAuth(), sessionGuard(sessions), rbac('users:manage', rbacService), c.createPermission);
  router.post('/roles/:roleName/permissions',
    jwtAuth(), sessionGuard(sessions), rbac('users:manage', rbacService), c.mapPermissionsToRole);
  router.post('/users/:userId/roles',
    jwtAuth(), sessionGuard(sessions), rbac('users:manage', rbacService), c.mapRolesToUser);

  // Admin list/delete/read helpers
  const guard = [jwtAuth(), sessionGuard(sessions), rbac('users:manage', rbacService)];

  router.get('/roles', ...guard, admin.listRoles);
  router.delete('/roles/:name', ...guard, admin.deleteRole);

  router.get('/permissions', ...guard, admin.listPermissions);
  router.delete('/permissions/:name', ...guard, admin.deletePermission);

  router.get('/users/:userId/roles', ...guard, admin.getUserRoles);
  router.delete('/users/:userId/roles', ...guard, admin.removeUserRoles);

  router.get('/roles/:name/permissions', ...guard, admin.getRolePermissions);
  router.delete('/roles/:name/permissions', ...guard, admin.removeRolePermissions);

  return router;
};
