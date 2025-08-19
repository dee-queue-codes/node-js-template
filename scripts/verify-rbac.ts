import { dataSource } from '../src/core/db/data-source.js';

async function verifyRBAC() {
  try {
    console.log('Initializing data source...');
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
    }
    
    const queryRunner = dataSource.createQueryRunner();
    
    try {
      // Check database connection
      console.log('\n=== Database Connection ===');
      const dbInfo = await queryRunner.query('SELECT DATABASE() as db, USER() as user, VERSION() as version');
      console.log('Database:', dbInfo[0].db);
      console.log('User:', dbInfo[0].user);
      console.log('MySQL Version:', dbInfo[0].version);
      
      // List all tables
      console.log('\n=== Tables ===');
      const tables = await queryRunner.query(`
        SELECT table_name, table_rows, engine, table_collation 
        FROM information_schema.tables 
        WHERE table_schema = DATABASE()
      `);
      console.table(tables);
      
      // Check roles
      console.log('\n=== Roles ===');
      const roles = await queryRunner.query('SELECT * FROM roles');
      console.table(roles);
      
      // Check permissions
      console.log('\n=== Permissions ===');
      const permissions = await queryRunner.query('SELECT * FROM permissions');
      console.table(permissions);
      
      // Check role_permissions
      console.log('\n=== Role Permissions ===');
      const rolePermissions = await queryRunner.query(`
        SELECT r.name as role, p.name as permission, p.resource, p.action 
        FROM role_permissions rp
        JOIN roles r ON rp.role_id = r.id
        JOIN permissions p ON rp.permission_id = p.id
        ORDER BY r.name, p.resource, p.action
      `);
      console.table(rolePermissions);
      
      // Check user_roles
      console.log('\n=== User Roles ===');
      const userRoles = await queryRunner.query(`
        SELECT u.email, r.name as role, r.description
        FROM users u
        JOIN user_roles ur ON u.id = ur.user_id
        JOIN roles r ON ur.role_id = r.id
        ORDER BY u.email, r.name
      `);
      console.table(userRoles.length > 0 ? userRoles : 'No user roles assigned yet');
      
    } finally {
      await queryRunner.release();
    }
    
  } catch (error) {
    console.error('Error verifying RBAC data:', error);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log('\nDatabase connection closed');
    }
  }
}

verifyRBAC().catch(console.error);
