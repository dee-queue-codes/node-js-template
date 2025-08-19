import { DataSource } from 'typeorm';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Import all entities
import { User } from '../../modules/auth/models/user.model.js';
import { Credentials } from '../../modules/auth/models/credentials.model.js';
import { Role } from '../../modules/auth/models/role.model.js';
import { Permission } from '../../modules/auth/models/permission.model.js';
import { ActivityLog } from '../../modules/auth/models/activity-log.model.js';
import { Group } from '../../modules/auth/models/group.model.js';
import { UserGroup } from '../../modules/auth/models/user-group.model.js';
import { UserGroupPermission } from '../../modules/auth/models/user-group-permission.model.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Log database connection details for debugging
console.log('Database connection details:', {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  database: process.env.DB_NAME || 'enterprise_db',
  type: 'mysql'
});

// Initialize the data source
const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'enterprise_db',
  synchronize: false, // Always disabled in favor of migrations
  migrationsRun: false, // We'll run migrations manually in application startup
  migrations: [path.join(__dirname, '../../migrations/*.ts')],
  migrationsTableName: 'migrations',
  logging: process.env.NODE_ENV === 'development',
  entities: [
    User,
    Credentials,
    Role,
    Permission,
    ActivityLog,
    Group,
    UserGroup,
    UserGroupPermission,
  ],
  // MySQL specific options
  charset: 'utf8mb4_unicode_ci',
  supportBigNumbers: true,
  bigNumberStrings: false,
  timezone: 'Z', // Use UTC timezone
  // Connection pooling options
  poolSize: parseInt(process.env.DB_POOL_SIZE || '10'),
  connectTimeout: 60000, // 60 seconds
  extra: {
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  },
});

export default dataSource;

/**
 * Initialize the database connection and run pending migrations
 * @returns Promise<DataSource> The initialized data source
 */
export async function initializeDatabase(): Promise<typeof dataSource> {
  try {
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
      console.log('Database connection established successfully');
      
      // Run pending migrations
      const pendingMigrations = await dataSource.showMigrations();
      if (pendingMigrations) {
        console.log('Running database migrations...');
        await dataSource.runMigrations();
        console.log('Database migrations completed successfully');
      } else {
        console.log('No pending migrations to run');
      }
    }
    
    return dataSource;
  } catch (error: unknown) {
    console.error('Failed to initialize database:', error);
    
    // Provide more detailed error information
    if (error && typeof error === 'object' && 'code' in error) {
      const err = error as { code: string; message: string };
      if (err.code === 'ECONNREFUSED') {
        console.error('Database connection refused. Please check if the database server is running.');
      } else if (err.code === 'ER_BAD_DB_ERROR') {
        console.error('Database does not exist. Please create the database first.');
      } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error('Access denied. Please check your database credentials.');
      }
    }
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Database initialization failed: ${errorMessage}`);
  }
}

/**
 * Close the database connection
 * @returns Promise<void>
 */
export async function closeDatabase(): Promise<void> {
  if (dataSource.isInitialized) {
    await dataSource.destroy();
    console.log('Database connection closed');
  }
}

// Handle application termination
process.on('SIGINT', async () => {
  await closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeDatabase();
  process.exit(0);
});
