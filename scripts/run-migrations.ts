import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load environment variables
config();

// Get the directory name in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the main application's data source
import { dataSource } from '../src/core/db/data-source';

// Configure the data source for migrations
dataSource.setOptions({
  migrations: [path.join(__dirname, '../src/migrations/*.ts')],  // Changed to use wildcard
  migrationsTableName: 'migrations',
  logging: ['error', 'warn', 'migration'],
  migrationsRun: true,  // Ensure migrations run on initialization
});

// Initialize the data source and run migrations
async function runMigrations() {
  try {
    console.log('Initializing data source...');
    await dataSource.initialize();
    console.log('Data Source has been initialized!');

    console.log('Running migrations...');
    await dataSource.runMigrations();
    console.log('Migrations have been run successfully!');
  } catch (error) {
    console.error('Error during migration:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

runMigrations();
