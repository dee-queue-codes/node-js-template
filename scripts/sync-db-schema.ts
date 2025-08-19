import { DataSource, getConnection } from 'typeorm';
import dataSource from '../src/core/db/data-source';
import { User } from '../src/modules/auth/models/user.model';
import { Role } from '../src/modules/auth/models/role.model';
import { Permission } from '../src/modules/auth/models/permission.model';
import { Credentials } from '../src/modules/auth/models/credentials.model';
import { RoleService } from '../src/modules/auth/services/role.service';
import { PermissionService } from '../src/modules/auth/services/permission.service';
import { UserService } from '../src/modules/auth/services/user.service';

/**
 * This script synchronizes the database schema with the TypeORM entities.
 * WARNING: This will drop existing tables and recreate them. Use with caution in production.
 */
async function syncDatabaseSchema() {
  try {
    console.log('Initializing database connection...');
    await dataSource.initialize();
    
    console.log('Dropping existing tables...');
    await dataSource.dropDatabase();
    
    console.log('Synchronizing database schema...');
    await dataSource.synchronize(true);
    
    console.log('Database schema synchronized successfully!');
    
    // Initialize services using their singleton instances
    const permissionService = PermissionService.getInstance();
    const roleService = RoleService.getInstance();
    const userService = UserService.getInstance();
    
    console.log('Creating default permissions...');
    try {
      await permissionService.createPermission({
        name: 'user:read',
        description: 'Read user information'
      });
      
      await permissionService.createPermission({
        name: 'user:write',
        description: 'Create and update users'
      });
      
      console.log('Creating default roles...');
      await roleService.createRole({
        name: 'admin',
        description: 'Administrator with full access',
        permissionNames: ['user:read', 'user:write']
      });
      
      await roleService.createRole({
        name: 'user',
        description: 'Regular user with basic access',
        permissionNames: ['user:read']
      });
    } catch (error) {
      // If permissions or roles already exist, that's fine
      if (!error.message.includes('already exists')) {
        throw error;
      }
      console.log('Default permissions and roles already exist');
    }
    
    console.log('Default roles and permissions created successfully!');
    
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
    process.exit(0);
  }
}

// Run the function
syncDatabaseSchema();
