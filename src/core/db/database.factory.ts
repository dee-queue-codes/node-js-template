import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../../modules/auth/models/user.model.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define database configuration types
type DatabaseType = 'mysql' | 'postgres' | 'better-sqlite3' | 'aurora-mysql';

// Common configuration for all environments
const commonConfig = {
  entities: [User],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  migrations: [path.join(__dirname, '../../migrations/*.js')],
  migrationsTableName: 'migrations',
  migrationsRun: false,
  subscribers: [path.join(__dirname, '../subscribers/*.js')],
};

// Helper function to create a properly typed database config
export function getDatabaseConfig(): DataSourceOptions {
  // For testing, always use SQLite in-memory
  if (process.env.NODE_ENV === 'test') {
    return {
      ...commonConfig,
      type: 'better-sqlite3',
      database: ':memory:',
      dropSchema: true,
      enableWAL: false,
    } as const;
  }

  const databaseType = (process.env.DATABASE_TYPE || 'mysql').toLowerCase() as DatabaseType;
  
  switch (databaseType) {
    case 'mysql':
      return {
        ...commonConfig,
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        username: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'node_starter',
        timezone: 'Z',
        charset: 'utf8mb4_unicode_ci',
        supportBigNumbers: true,
        bigNumberStrings: false,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
        connectTimeout: 30000,
        acquireTimeout: 30000,
        extra: {
          connectionLimit: 10,
        },
      } as const;

    // case 'postgres':
    //   return {
    //     ...commonConfig,
    //     type: 'postgres',
    //     host: process.env.DB_HOST || 'localhost',
    //     port: parseInt(process.env.DB_PORT || '5432'),
    //     username: process.env.DB_USERNAME || 'postgres',
    //     password: process.env.DB_PASSWORD || 'postgres',
    //     database: process.env.DB_NAME || 'node_starter',
    //     ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    //     applicationName: 'node-starter-app',
    //   } as const;

    case 'aurora-mysql':
      return {
        ...commonConfig,
        type: 'aurora-mysql',
        region: process.env.AWS_REGION || 'us-east-1',
        secretArn: process.env.DB_SECRET_ARN || '',
        resourceArn: process.env.DB_CLUSTER_ARN || '',
        database: process.env.DB_NAME || 'node_starter',
      } as const;

    default:
      // Default to SQLite for development
      return {
        ...commonConfig,
        type: 'better-sqlite3',
        database: process.env.SQLITE_PATH || './data/database.sqlite',
        enableWAL: true,
      } as const;
  }
}
