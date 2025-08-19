import { createConnection, getConnection } from 'typeorm';
import dataSource from '../src/core/db/data-source';
import { Permission } from '../src/modules/auth/models/permission.model';
import { Role } from '../src/modules/auth/models/role.model';

async function initializeDatabase() {
  try {
    console.log('Initializing database connection...');
    await dataSource.initialize();
    
    console.log('Synchronizing database schema...');
    await dataSource.synchronize(true);
    console.log('Database schema synchronized successfully!');
    
    // Create default permissions
    console.log('Creating default permissions...');
    const permissionRepository = dataSource.getRepository(Permission);
    const roleRepository = dataSource.getRepository(Role);
    
    // Check if permissions already exist
    const existingPermissions = await permissionRepository.find();
    let userReadPermission, userWritePermission;
    
    if (existingPermissions.length === 0) {
      userReadPermission = permissionRepository.create({
        name: 'user:read',
        description: 'Read user information'
      });
      
      userWritePermission = permissionRepository.create({
        name: 'user:write',
        description: 'Create and update users'
      });
      
      await permissionRepository.save([userReadPermission, userWritePermission]);
      console.log('Default permissions created successfully!');
    } else {
      console.log('Permissions already exist, skipping...');
      userReadPermission = existingPermissions.find(p => p.name === 'user:read');
      userWritePermission = existingPermissions.find(p => p.name === 'user:write');
    }
    
    // Create default roles
    console.log('Creating default roles...');
    const existingRoles = await roleRepository.find();
    
    if (existingRoles.length === 0) {
      const adminRole = roleRepository.create({
        name: 'admin',
        description: 'Administrator with full access'
      });
      
      const userRole = roleRepository.create({
        name: 'user',
        description: 'Regular user with basic access'
      });
      
      await roleRepository.save([adminRole, userRole]);
      console.log('Default roles created successfully!');
      
      // Set up role-permission relationships
      if (userReadPermission && userWritePermission) {
        await dataSource
          .createQueryBuilder()
          .relation(Role, 'permissions')
          .of(adminRole)
          .add([userReadPermission, userWritePermission]);
          
        await dataSource
          .createQueryBuilder()
          .relation(Role, 'permissions')
          .of(userRole)
          .add([userReadPermission]);
          
        console.log('Role-permission relationships established!');
      }
    } else {
      console.log('Roles already exist, skipping...');
    }
    
    console.log('Database initialization completed successfully!');
    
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

// Run the initialization
initializeDatabase();
