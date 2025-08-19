import { Request, Response } from 'express';
import { RbacService } from '../services/rbac.service.js';

export class RbacController {
  constructor(private readonly svc: RbacService) {}

  createRole = async (req: Request, res: Response) => {
    const { name, description } = req.body ?? {};
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ success: false, error: { message: 'name is required' } });
    }
    const role = await this.svc.createRole({ name, description });
    res.json({ success: true, data: role });
  };

  createPermission = async (req: Request, res: Response) => {
    const { name, description, resource, action } = req.body ?? {};
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ success: false, error: { message: 'name is required' } });
    }
    const perm = await this.svc.createPermission({ name, description, resource, action });
    res.json({ success: true, data: perm });
  };

  mapPermissionsToRole = async (req: Request, res: Response) => {
    const roleName = req.params.roleName;
    if (!roleName) {
      return res.status(400).json({ success: false, error: { message: 'roleName is required' } });
    }
    const { permissionNames } = req.body ?? {};
    if (!Array.isArray(permissionNames) || permissionNames.length === 0) {
      return res.status(400).json({ success: false, error: { message: 'permissionNames (string[]) is required' } });
    }
    const out = await this.svc.assignPermissionsToRole(roleName, permissionNames);
    res.json({ success: true, data: out });
  };

  mapRolesToUser = async (req: Request, res: Response) => {
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ success: false, error: { message: 'userId is required' } });
    }
    const { roleNames } = req.body ?? {};
    if (!Array.isArray(roleNames) || roleNames.length === 0) {
      return res.status(400).json({ success: false, error: { message: 'roleNames (string[]) is required' } });
    }
    const out = await this.svc.assignRolesToUser(userId, roleNames);
    res.json({ success: true, data: out });
  };

  adminPing = async (_req: Request, res: Response) => {
    res.json({ success: true, data: { pong: true, scope: 'admin' } });
  };
}
