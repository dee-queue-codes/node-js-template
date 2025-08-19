import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { DataSource } from 'typeorm';

// Load environment variables
config();

// Get the directory name in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import entities
import { User } from '../src/modules/auth/models/user.model.js';
import { Role } from '../src/modules/auth/models/role.model.js';
import { Permission } from '../src/modules/auth/models/permission.model.js';

// Create a new data source instance
const dataSource = new DataSource({
  type: 'mysql', 
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'node_starter',
  synchronize: false,
  logging: true,
  entities: [User, Role, Permission],
  migrations: [path.join(__dirname, '../src/migrations/*.ts')],
  migrationsTableName: 'migrations',
  migrationsRun: false,
  charset: 'utf8mb4_unicode_ci',
  supportBigNumbers: true,
  bigNumberStrings: false,
  timezone: 'Z',
});

// Initialize the data source and run migrations
async function runMigrations() {
  try {
    console.log('Initializing data source...');
    await dataSource.initialize();
    console.log('Data Source has been initialized!');

    console.log('Running migrations...');
    await dataSource.runMigrations({ transaction: 'all' });
    console.log('Migrations have been run successfully!');
    
    // Show applied migrations
    const appliedMigrations = await dataSource.query('SELECT * FROM migrations');
    console.log('\nApplied migrations:');
    console.table(appliedMigrations);
    
    // Show all tables in the database
    const tables = await dataSource.query(`
      SELECT table_name, table_rows, engine, table_collation 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE()`);
    console.log('\nTables in database:');
    console.table(tables);
    
  } catch (error) {
    console.error('Error during migration:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
    console.log('\nDatabase connection closed');
  }
}

runMigrations().catch(console.error);
