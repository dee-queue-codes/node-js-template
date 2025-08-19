import { dataSource } from '../src/core/db/data-source.js';

async function checkDatabase() {
  try {
    console.log('Initializing data source...');
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
      console.log('Data source initialized successfully');
    }
    
    const queryRunner = dataSource.createQueryRunner();
    
    try {
      // Check database connection
      console.log('\n=== Database Connection ===');
      const dbInfo = await queryRunner.query('SELECT DATABASE() as db, USER() as user, VERSION() as version');
      console.log('Database:', dbInfo[0].db);
      console.log('User:', dbInfo[0].user);
      console.log('MySQL Version:', dbInfo[0].version);
      
      // List all databases
      console.log('\n=== Databases ===');
      const databases = await queryRunner.query('SHOW DATABASES');
      console.table(databases);
      
      // List all tables in the current database
      console.log('\n=== Tables ===');
      const tables = await queryRunner.query(`
        SELECT table_name, table_rows, engine, table_collation 
        FROM information_schema.tables 
        WHERE table_schema = DATABASE()
      `);
      console.table(tables);
      
      // Check if migrations table exists
      console.log('\n=== Migrations Table ===');
      try {
        const migrations = await queryRunner.query('SELECT * FROM migrations');
        console.log('Migrations table exists with', migrations.length, 'entries');
        console.table(migrations);
      } catch (error: any) {
        console.log('Migrations table does not exist or is not accessible:', error.message);
      }
      
      // Check specific RBAC tables
      console.log('\n=== RBAC Tables ===');
      const rbacTables = ['users', 'roles', 'permissions', 'user_roles', 'role_permissions'];
      for (const table of rbacTables) {
        try {
          const result = await queryRunner.query(`SHOW CREATE TABLE \`${table}\``);
          console.log(`\n${table.toUpperCase()} table structure:`);
          console.log(result[0]['Create Table']);
        } catch (error: any) {
          console.log(`Table '${table}' does not exist or is not accessible:`, error.message);
        }
      }
      
    } finally {
      await queryRunner.release();
    }
    
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log('\nDatabase connection closed');
    }
  }
}

checkDatabase().catch(console.error);
