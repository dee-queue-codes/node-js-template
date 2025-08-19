import { DataSource } from 'typeorm';
import { Role } from '../models/role.model.js';
import { Permission } from '../models/permission.model.js';

export interface CreateRoleDto {
  name: string;
  description?: string;
}

export interface CreatePermissionDto {
  name: string;
  description?: string;
  resource?: string;
  action?: string;
}

export class RbacService {
  constructor(private readonly ds: DataSource) {}

  // ---------- Roles ----------
  async createRole(dto: CreateRoleDto) {
    const repo = this.ds.getRepository(Role);
    const exists = await repo.findOne({ where: { name: dto.name } });
    if (exists) return exists;

    // Role.description is string in your model; default to ''
    const role = repo.create({ name: dto.name, description: dto.description ?? '' });
    return repo.save(role);
  }

  async listRoles(): Promise<{ name: string; description: string | null }[]> {
    const roles = await this.ds.getRepository(Role).find();
    return roles.map(r => ({ name: r.name, description: r.description ?? null }));
  }

  async deleteRole(name: string): Promise<boolean> {
    // use raw SQL for the two junctions (since there are no junction entities)
    await this.ds.query(`DELETE FROM role_permissions WHERE role_name = ?`, [name]);
    await this.ds.query(`DELETE FROM user_roles    WHERE role_name = ?`, [name]);
    const res: any = await this.ds.getRepository(Role).delete({ name: name as any });
    return (res?.affected ?? 0) > 0;
  }

  // ---------- Permissions ----------
  async createPermission(dto: CreatePermissionDto) {
    const repo = this.ds.getRepository(Permission);
    const exists = await repo.findOne({ where: { name: dto.name } });
    if (exists) return exists;

    const base: Partial<Permission> = { name: dto.name };
    if (typeof dto.description === 'string') base.description = dto.description;
    if (typeof dto.resource === 'string')    base.resource    = dto.resource;
    if (typeof dto.action === 'string')      base.action      = dto.action;

    const perm = repo.create(base);
    return repo.save(perm);
  }

  async listPermissions(): Promise<{
    id: number; name: string; description: string | null; resource: string | null; action: string | null;
  }[]> {
    const perms = await this.ds.getRepository(Permission).find();
    return perms.map(p => ({
      id: p.id!,
      name: p.name,
      description: p.description ?? null,
      resource: p.resource ?? null,
      action: p.action ?? null,
    }));
  }

  async deletePermission(name: string): Promise<boolean> {
    await this.ds.query(`DELETE FROM role_permissions WHERE permission_name = ?`, [name]);
    const res: any = await this.ds.getRepository(Permission).delete({ name: name as any });
    return (res?.affected ?? 0) > 0;
  }

  // ---------- Junction inserts (idempotent) ----------
  async assignPermissionsToRole(roleName: string, permissionNames: string[]) {
    if (!permissionNames.length) return { inserted: 0 };

    const role = await this.ds.getRepository(Role).findOne({ where: { name: roleName } });
    if (!role) throw new Error(`Role not found: ${roleName}`);

    const perms = await this.ds.getRepository(Permission).find({
      where: permissionNames.map(name => ({ name })),
    });
    const found = new Set(perms.map(p => p.name));
    const missing = permissionNames.filter(n => !found.has(n));
    if (missing.length) throw new Error(`Missing permissions: ${missing.join(', ')}`);

    const values = permissionNames.map(n => `('${roleName}','${n}')`).join(',');
    const sql = `INSERT IGNORE INTO role_permissions (role_name, permission_name) VALUES ${values}`;
    const res: any = await this.ds.query(sql);
    return { inserted: res?.affectedRows ?? 0 };
  }

  async assignRolesToUser(userId: string, roleNames: string[]) {
    if (!roleNames.length) return { inserted: 0 };

    const roles = await this.ds.getRepository(Role).find({
      where: roleNames.map(name => ({ name })),
    });
    const found = new Set(roles.map(r => r.name));
    const missing = roleNames.filter(n => !found.has(n));
    if (missing.length) throw new Error(`Missing roles: ${missing.join(', ')}`);

    const values = roleNames.map(n => `('${userId}','${n}')`).join(',');
    const sql = `INSERT IGNORE INTO user_roles (user_id, role_name) VALUES ${values}`;
    const res: any = await this.ds.query(sql);
    return { inserted: res?.affectedRows ?? 0 };
  }

  // ---------- Lookups / checks ----------
  async getUserRoles(userId: string): Promise<string[]> {
    const rows = await this.ds.query(
      `SELECT ur.role_name AS roleName FROM user_roles ur WHERE ur.user_id = ?`,
      [userId],
    );
    return rows.map((r: any) => r.roleName);
  }

  async getRolePermissions(roleName: string): Promise<string[]> {
    const rows = await this.ds.query(
      `SELECT rp.permission_name AS permissionName FROM role_permissions rp WHERE rp.role_name = ?`,
      [roleName],
    );
    return rows.map((r: any) => r.permissionName);
  }

  async getUserPermissions(userId: string, rolesHint?: string[]): Promise<Set<string>> {
    const roles = Array.isArray(rolesHint) ? rolesHint : await this.getUserRoles(userId);
    if (!roles.length) return new Set<string>();
    const permsByRole = await Promise.all(roles.map(r => this.getRolePermissions(r)));
    return new Set(permsByRole.flat());
  }

  async hasPermission(userId: string, requiredPermission: string, rolesHint?: string[]): Promise<boolean> {
    const perms = await this.getUserPermissions(userId, rolesHint);
    return perms.has(requiredPermission);
  }

  // ---------- Admin helpers ----------
  async getUserRolesDetailed(userId: string): Promise<string[]> {
    return this.getUserRoles(userId);
  }

  async removeUserRoles(userId: string, roleNames: string[]): Promise<number> {
    if (!roleNames.length) return 0;
    const qMarks = roleNames.map(() => '?').join(',');
    const res: any = await this.ds.query(
      `DELETE FROM user_roles WHERE user_id = ? AND role_name IN (${qMarks})`,
      [userId, ...roleNames],
    );
    return res?.affectedRows ?? 0;
  }

  async removeRolePermissions(roleName: string, permissionNames: string[]): Promise<number> {
    if (!permissionNames.length) return 0;
    const qMarks = permissionNames.map(() => '?').join(',');
    const res: any = await this.ds.query(
      `DELETE FROM role_permissions WHERE role_name = ? AND permission_name IN (${qMarks})`,
      [roleName, ...permissionNames],
    );
    return res?.affectedRows ?? 0;
  }
}
