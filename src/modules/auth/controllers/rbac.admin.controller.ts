import type { Request, Response } from 'express';
import type { RbacService } from '../services/rbac.service.js';

export class RbacAdminController {
  constructor(private rbac: RbacService) {}

  listRoles = async (_req: Request, res: Response) => {
    const roles = await this.rbac.listRoles();
    return res.json({ success: true, data: roles });
  };

  deleteRole = async (req: Request, res: Response) => {
    const name = req.params?.name;
    if (!name) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'role name is required' } });
    }
    const ok = await this.rbac.deleteRole(name);
    return res.json({ success: true, data: { deleted: ok } });
  };

  listPermissions = async (_req: Request, res: Response) => {
    const perms = await this.rbac.listPermissions();
    return res.json({ success: true, data: perms });
  };

  deletePermission = async (req: Request, res: Response) => {
    const name = req.params?.name;
    if (!name) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'permission name is required' } });
    }
    const ok = await this.rbac.deletePermission(name);
    return res.json({ success: true, data: { deleted: ok } });
  };

  getUserRoles = async (req: Request, res: Response) => {
    const userId = req.params?.userId;
    if (!userId) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'userId is required' } });
    }
    const roles = await this.rbac.getUserRolesDetailed(userId);
    return res.json({ success: true, data: { userId, roles } });
  };

  removeUserRoles = async (req: Request, res: Response) => {
    const userId = req.params?.userId;
    const { roleNames } = (req.body ?? {}) as { roleNames?: string[] };
    if (!userId || !Array.isArray(roleNames) || roleNames.length === 0) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'userId and roleNames required' } });
    }
    const removed = await this.rbac.removeUserRoles(userId, roleNames);
    return res.json({ success: true, data: { removed } });
  };

  getRolePermissions = async (req: Request, res: Response) => {
    const name = req.params?.name;
    if (!name) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'role name is required' } });
    }
    const list = await this.rbac.getRolePermissions(name);
    return res.json({ success: true, data: { role: name, permissionNames: list } });
  };

  removeRolePermissions = async (req: Request, res: Response) => {
    const name = req.params?.name;
    const { permissionNames } = (req.body ?? {}) as { permissionNames?: string[] };
    if (!name || !Array.isArray(permissionNames) || permissionNames.length === 0) {
      return res.status(400).json({ success: false, error: { code: 'AUTH_BAD_REQUEST', message: 'role name and permissionNames required' } });
    }
    const removed = await this.rbac.removeRolePermissions(name, permissionNames);
    return res.json({ success: true, data: { removed } });
  };
}
