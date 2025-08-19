import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load environment variables
config();

// Get the directory name in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the data source configuration
const { getDatabaseConfig } = await import('../src/core/db/database.factory.js');

// Get the database configuration
const dbConfig = getDatabaseConfig();

// Create a new data source instance
const dataSource = new DataSource({
  ...dbConfig,
  entities: [path.join(__dirname, '../src/modules/**/*.model.js')],
  migrations: [path.join(__dirname, '../src/migrations/*.js')],
  subscribers: [],
});

// Initialize the data source and revert the last migration
async function revertMigrations() {
  try {
    console.log('Initializing data source...');
    await dataSource.initialize();
    console.log('Data Source has been initialized!');

    console.log('Dropping all tables...');
    await dataSource.dropDatabase();
    console.log('All tables have been dropped successfully!');
  } catch (error) {
    console.error('Error during migration revert:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

revertMigrations();
