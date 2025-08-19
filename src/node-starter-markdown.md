# Node.js Starter Project

A modular, enterprise-grade Node.js starter project with TypeScript support and AWS Lambda compatibility.

## Project Overview

This project serves as a foundation for building scalable Node.js applications. It provides a modular architecture with common enterprise features and follows TypeScript best practices.

## Key Features

### Core Infrastructure

- **TypeScript Support**: Full TypeScript integration with strict type checking
- **AWS Lambda Ready**: Optimized for AWS Lambda deployment
- **Database Integration**: TypeORM support for multiple database types
- **Redis Integration**: Built-in Redis support for caching
- **Configuration Management**: Environment-based configuration system
- **Health Monitoring**: Built-in health check endpoints
- **Authentication System**: Complete user authentication and authorization

### Business Modules

1. **Authentication Module**
   - User management with JWT authentication
   - Role-based access control (RBAC)
   - Permission management system
   - Password hashing and security
   - Session management
   - User profile management
   - Social authentication support

2. **Property Management Module**
   - Comprehensive property CRUD operations
   - Unit management with relationships
   - Property types and classifications
   - Media management (photos, documents)
   - Amenity tracking and management
   - Property relationships and associations
   - Property status tracking
   - Property search and filtering

3. **Booking Module**
   - Property viewing scheduling
   - Reservation management
   - Booking status tracking
   - Calendar integration
   - Notification system
   - Booking history

4. **Contract Management Module**
   - Contract creation and management
   - Document management
   - Contract templates
   - Digital signatures
   - Contract status tracking
   - Contract history

5. **Job Requests Module**
   - Job request management
   - Service provider management
   - Job scheduling
   - Status tracking
   - Payment processing
   - Review system

6. **Messaging Module**
   - Real-time messaging
   - Message history
   - Notification system
   - Thread management
   - Message types (text, files)
   - Message status tracking

7. **Ticketing Module**
   - Ticket creation and management
   - Priority management
   - Status tracking
   - Assignment system
   - Resolution tracking
   - Analytics and reporting

8. **Resource Management Module**
   - Media asset management
   - Document storage
   - File versioning
   - Access control
   - Resource tagging
   - Resource categorization

9. **Health Monitoring Module**
   - System health checks
   - Dependency status monitoring
   - Performance metrics
   - Error tracking
   - Resource utilization monitoring
   - API health monitoring

### Additional Features

1. **API Gateway**
   - Route management
   - Rate limiting
   - API versioning
   - Request validation
   - Response transformation

2. **Security Features**
   - JWT authentication
   - Role-based access control
   - Rate limiting
   - CORS configuration
   - Security headers
   - Input validation
   - CSRF protection

3. **Caching System**
   - Redis integration
   - Cache invalidation
   - Cache strategies
   - Performance optimization
   - Cache monitoring

4. **Logging System**
   - Structured logging
   - Log levels
   - Error tracking
   - Performance monitoring
   - Log rotation
   - External logging integration

5. **Error Handling**
   - Global error handling
   - Custom error responses
   - Error tracking
   - Error reporting
   - Error categorization

6. **Testing Infrastructure**
   - Unit testing
   - Integration testing
   - E2E testing
   - Test coverage
   - Mocking utilities
   - Test data management

### Technical Architecture

1. **Database Layer**
   - TypeORM integration
   - Multiple database support
   - Migration system
   - Query optimization
   - Connection pooling
   - Transaction management

2. **Service Layer**
   - Business logic separation
   - Dependency injection
   - Service composition
   - Error handling
   - Validation

3. **API Layer**
   - RESTful API design
   - Request validation
   - Response formatting
   - Error handling
   - Rate limiting

4. **Integration Layer**
   - AWS Lambda integration
   - Serverless deployment
   - Cloud services integration
   - External API integration
   - Webhook management

### Development Tools

1. **Build Tools**
   - TypeScript compilation
   - Linting and formatting
   - Code quality checks
   - Build optimization

2. **Testing Tools**
   - Jest integration
   - Test coverage
   - Mocking utilities
   - Test reporting

3. **Development Environment**
   - Hot reloading
   - Debugging support
   - Development server
   - Environment configuration

4. **Deployment Tools**
   - AWS Lambda deployment
   - Serverless deployment
   - CI/CD integration
   - Environment management

### Security Features

1. **Authentication**
   - JWT-based authentication
   - Session management
   - Password hashing
   - Social login integration

2. **Authorization**
   - Role-based access control
   - Permission management
   - Resource-based access control
   - Policy enforcement

3. **Data Protection**
   - Input validation
   - Output sanitization
   - SQL injection prevention
   - XSS protection
   - CSRF protection

4. **Security Headers**
   - CORS configuration
   - Content Security Policy
   - XSS protection headers
   - Security best practices

### Performance Optimization

1. **Caching Strategy**
   - Redis integration
   - Cache invalidation
   - Cache warming
   - Cache monitoring

2. **Database Optimization**
   - Query optimization
   - Index management
   - Connection pooling
   - Batch operations

3. **API Optimization**
   - Response compression
   - ETag support
   - Caching headers
   - Rate limiting

4. **Code Optimization**
   - Async/await usage
   - Memory management
   - Performance monitoring
   - Resource utilization

### Monitoring and Analytics

1. **System Monitoring**
   - Health checks
   - Performance metrics
   - Error tracking
   - Resource utilization

2. **API Monitoring**
   - Request/response tracking
   - Latency monitoring
   - Error rates
   - API usage analytics

3. **Business Analytics**
   - User behavior tracking
   - Feature usage analytics
   - Performance metrics
   - Business KPIs

### Development Guidelines

1. **Code Style**
   - TypeScript best practices
   - Naming conventions
   - Code organization
   - Error handling
   - Testing requirements

2. **Database Naming Convention**
   - All database table columns must use snake_case naming convention
   - Example: `first_name`, `last_name`, `created_at`, `updated_at`
   - This convention applies to all tables including join tables
   - TypeORM decorators should specify the snake_case name when different from the TypeScript property name

3. **Security Guidelines**
   - Input validation
   - Output sanitization
   - Authentication requirements
   - Authorization requirements
   - Security headers

4. **Performance Guidelines**
   - API response times
   - Database query optimization
   - Caching requirements
   - Resource utilization

5. **Testing Guidelines**
   - Test coverage requirements
   - Testing strategies
   - Mocking requirements
   - Integration testing
   - E2E testing

### Contributing Guidelines

1. **Development Workflow**
   - Branch naming conventions
   - Commit message format
   - Pull request process
   - Code review process
   - Merge requirements

2. **Testing Requirements**
   - Unit test coverage
   - Integration test coverage
   - E2E test requirements
   - Test documentation

3. **Documentation Requirements**
   - Code documentation
   - API documentation
   - Configuration documentation
   - Deployment documentation

4. **Code Quality**
   - Linting requirements
   - Code formatting
   - Error handling
   - Security requirements

### Support and Maintenance

1. **Bug Reporting**
   - Bug tracking process
   - Severity classification
   - Bug resolution process
   - Bug verification

2. **Feature Requests**
   - Request process
   - Priority classification
   - Implementation process
   - Testing requirements

3. **Security Issues**
   - Reporting process
   - Severity classification
   - Response process
   - Patching process

4. **Maintenance**
 Y   - Regular updates
   - Security patches
   - Performance optimization
   - Code cleanup

### License and Copyright

1. **License Information**
   - License type
   - Usage rights
   - Distribution rights
   - Modification rights

2. **Copyright Information**
   - Copyright holders
   - Copyright years
   - Copyright notices
   - License notices

3. **Third-party Licenses**
   - Dependencies
   - License compatibility
   - Usage requirements
   - Distribution requirements

4. **Attribution Requirements**
   - Required attributions
   - Attribution format
   - Attribution placement
   - Attribution requirements

### Community and Support

1. **Community Resources**
   - Documentation
   - Support channels
   - Community forums
   - Issue tracking

2. **Support Options**
   - Commercial support
   - Community support
   - Documentation support
   - Issue tracking

3. **Contributor Guidelines**
   - Contribution process
   - Code of conduct
   - Development guidelines
   - Testing requirements

4. **Project Governance**
   - Project leadership
   - Decision-making process
   - Release process
   - Maintenance process

## Technical Requirements

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- TypeScript >= 4.5.0
- TypeORM >= 0.3.0
- AWS CLI (for Lambda deployment)
- Redis (optional, for caching)

### Database Requirements

Supports multiple database types:

* MySQL (default for production)
* SQLite (recommended for development or testing)
* PostgreSQL
* MongoDB

**Database Switching Mechanism:**
The project uses a factory pattern to switch between database types via environment variables, ensuring flexibility and minimal code changes.

1. **Database Type Enum:**

   ```typescript
   export enum DatabaseType {
     MYSQL = 'mysql',
     SQLITE = 'sqlite',
     MONGODB = 'mongodb',
     POSTGRES = 'postgres',
   }
   ```

2. **Database Configuration Interface:**

   ```typescript
   export interface IDatabaseConfig {
     initialize(): Promise<DataSource>;
     getConnection(): DataSource;
     closeConnection(): Promise<void>;
     runMigrations(): Promise<void>;
     dropDatabase(): Promise<void>;
     getDataSourceOptions(): DataSourceOptions;
   }
   ```

3. **Database Factory:**

   ```typescript
   export class DatabaseFactory {
     public static createDatabaseConfig(type: DatabaseType = DatabaseType.POSTGRES): IDatabaseConfig {
       switch (type) {
         case DatabaseType.POSTGRES:
           return new PostgresConfig();
         case DatabaseType.MYSQL:
           return new MySqlConfig();
         case DatabaseType.SQLITE:
           return new SqliteConfig();
         case DatabaseType.MONGODB:
           return new MongodbConfig();
         default:
           throw new Error(`Unsupported database type: ${type}`);
       }
     }
   }
   ```

4. **Bootstrap Process:**

   * The application loads the database type from DATABASE_TYPE in .env:

     ```typescript
     import { DataSource } from 'typeorm';
     import { DatabaseFactory, DatabaseType } from './database.factory';
     import { ConfigService } from '../config';

     const configService = new ConfigService();
     const databaseType = configService.get('DATABASE_TYPE') as DatabaseType;
     const databaseConfig = DatabaseFactory.createDatabaseConfig(databaseType);
     export const AppDataSource = new DataSource(databaseConfig.getDataSourceOptions());
     ```

**Database Setup Example (TypeORM with SQLite):**

1. No installation is required, as SQLite is included with TypeORM.

2. Update .env for SQLite:

   ```env
   DATABASE_TYPE=sqlite
   DB_HOST=database.sqlite
   ```

3. Update src/core/db/connection.ts to use the factory pattern:

   ```typescript
   import { DataSource } from 'typeorm';
   import { DatabaseFactory, DatabaseType } from './database.factory';
   import { ConfigService } from '../config';

   const configService = new ConfigService();
   const databaseType = configService.get('DATABASE_TYPE') as DatabaseType;
   const databaseConfig = DatabaseFactory.createDatabaseConfig(databaseType);
   export const AppDataSource = new DataSource(databaseConfig.getDataSourceOptions());
   ```

4. Define SqliteConfig in src/core/db/database.factory.ts:

   ```typescript
   import { DataSourceOptions } from 'typeorm';
   import { BaseDatabaseConfig } from './base-database.config';

   export class SqliteConfig extends BaseDatabaseConfig {
     protected getConnectionConfig(): DataSourceOptions {
       return {
         type: 'sqlite',
         database: process.env.DB_HOST || 'database.sqlite',
         entities: [`${__dirname}/../../../**/*.model{.ts,.js}`],
         migrations: [`${__dirname}/../../../migrations/*{.ts,.js}`],
         synchronize: process.env.NODE_ENV !== 'production',
         logging: process.env.NODE_ENV === 'development',
       };
     }
   }
   ```

5. Run migrations to create the SQLite database and tables:

   ```bash
   npm run migrate
   ```

6. **WindSurf Tip:** Validate the SQLite configuration with:

   ```
   Validate my TypeORM configuration in src/core/db/connection.ts for SQLite using the DatabaseFactory pattern, ensuring compatibility with the project's setup.
   ```

**Database Setup Example (TypeORM with MySQL):**

1. Install MySQL server locally or use a hosted service (e.g., AWS RDS).

2. Create a database named enterprise_db:

   ```sql
   CREATE DATABASE enterprise_db;
   ```

3. Install the MySQL driver:

   ```bash
   npm install mysql2
   ```

4. Update .env for MySQL:

   ```env
   DATABASE_TYPE=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=your-password
   DB_NAME=enterprise_db
   ```

5. Define MySqlConfig in src/core/db/database.factory.ts:

   ```typescript
   import { DataSourceOptions } from 'typeorm';
   import { BaseDatabaseConfig } from './base-database.config';
   import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

   export class MySqlConfig extends BaseDatabaseConfig {
     protected getConnectionConfig(): DataSourceOptions {
       return {
         type: 'mysql',
         host: process.env.DB_HOST || 'localhost',
         port: parseInt(process.env.DB_PORT || '3306', 10),
         username: process.env.DB_USERNAME || 'root',
         password: process.env.DB_PASSWORD || 'your-password',
         database: process.env.DB_NAME || 'enterprise_db',
         entities: [`${__dirname}/../../../**/*.model{.ts,.js}`],
         migrations: [`${__dirname}/../../../migrations/*{.ts,.js}`],
         synchronize: process.env.NODE_ENV !== 'production',
         logging: process.env.NODE_ENV === 'development',
         migrationsTableName: 'migrations',
         namingStrategy: new SnakeNamingStrategy(),
       };
     }
   }
   ```

6. Run migrations:

   ```bash
   npm run migrate
   ```

7. **WindSurf Tip:** Generate a MySQL-compatible TypeORM entity with:

   ```
   Generate a TypeORM entity for a User model in src/modules/auth/models/user.model.ts with fields id (number), email (string), password (string), and createdAt (Date), compatible with MySQL and following the project's TypeScript conventions.
   ```

**Alternative Database Setup (Sequelize with MySQL):**

1. Install Sequelize and MySQL driver:

   ```bash
   npm install sequelize mysql2
   ```

2. Create a Sequelize configuration in src/core/db/sequelize.ts:

   ```typescript
   import { Sequelize } from 'sequelize';

   export const sequelize = new Sequelize({
     dialect: 'mysql',
     host: process.env.DB_HOST || 'localhost',
     port: parseInt(process.env.DB_PORT || '3306'),
     username: process.env.DB_USERNAME || 'root',
     password: process.env.DB_PASSWORD || 'your-password',
     database: process.env.DB_NAME || 'enterprise_db',
     models: ['src/modules/**/*.model{.ts,.js}'],
   });
   ```

3. Define a Sequelize model (e.g., in src/modules/auth/models/user.model.ts):

   ```typescript
   import { Model, DataTypes } from 'sequelize';
   import { sequelize } from '../../../core/db/sequelize';

   export class User extends Model {
     public id!: number;
     public email!: string;
     public password!: string;
     public createdAt!: Date;
   }

   User.init({
     id: {
       type: DataTypes.INTEGER,
       autoIncrement: true,
       primaryKey: true,
     },
     email: {
       type: DataTypes.STRING,
       allowNull: false,
       unique: true,
     },
     password: {
       type: DataTypes.STRING,
       allowNull: false,
     },
     createdAt: {
       type: DataTypes.DATE,
       allowNull: false,
       defaultValue: DataTypes.NOW,
     },
   }, {
     sequelize,
     modelName: 'User',
     tableName: 'users',
   });
   ```

4. Sync the database:

   ```typescript
   await sequelize.sync({ alter: true });
   ```

5. Update services to use Sequelize instead of TypeORM (e.g., in src/modules/auth/services/auth.service.ts):

   ```typescript
   import { User } from '../models/user.model';
   import { LoginDto } from '../types';
   import * as jwt from 'jsonwebtoken';

   export class AuthService {
     async login(loginDto: LoginDto): Promise<string> {
       const user = await User.findOne({ where: { email: loginDto.email } });
       if (!user) throw new Error('User not found');
       // Validate password (simplified for example)
       const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '1h' });
       return token;
     }
   }
   ```

6. **WindSurf Tip:** Generate a Sequelize model with:

   ```
   Generate a Sequelize model for a Property model in src/modules/properties/models/property.model.ts with fields id (number), name (string), and address (string), compatible with MySQL and following the project's conventions.
   ```

**Switching Between Databases:**

1. Update the .env file with the desired database type and settings:

   * For SQLite:

     ```env
     DATABASE_TYPE=sqlite
     DB_HOST=database.sqlite
     ```

   * For My emlSQL:

     ```env
     DATABASE_TYPE=mysql
     DB_HOST=localhost
     DB_PORT=3306
     DB_USERNAME=root
     DB_PASSWORD=your-password
     DB_NAME=enterprise_db
     ```

2. The DatabaseFactory in src/core/db/connection.ts automatically selects the appropriate configuration (e.g., SqliteConfig or MySqlConfig).

3. Run migrations to apply schema changes:

   ```bash
   npm run migrate
   ```

4. **WindSurf Tip:** Switch to SQLite with:

   ```
   Update src/core/db/connection.ts to use SQLite via the DatabaseFactory pattern, and validate the .env file for SQLite compatibility.
   ```

**Best Practices for Database Switching:**

* Always update DATABASE_TYPE in .env to match the desired database.
* Use npm run migrate to apply schema changes after switching.
* Test the new configuration locally (npm run dev) and in tests (npm test).
* Avoid hardcoding database credentials; rely on environment variables.
* For SQLite, ensure DB_HOST points to a valid file path (e.g., database.sqlite).

### Environment Variables

The application requires the following environment variables:

```typescript
// Required
NODE_ENV: 'development' | 'production' | 'test'
PORT: number
DATABASE_TYPE: 'mysql' | 'postgres' | 'sqlite' | 'mongodb'
DB_HOST: string
DB_PORT: number
JWT_SECRET: string

// Optional
REDIS_HOST: string = '127.0.0.1'
REDIS_PORT: number = 6379
REDIS_PASSWORD: string = ''
REDIS_DB: number = 0
CORS_ORIGIN: string = '*'
FE_BASE_URL: string = 'http://localhost:3000'
```

## Project Structure

```
enterprise-node-starter/
├── src/
│   ├── app.ts                  # Initializes app (e.g., sets up middlewares)
│   ├── server.ts               # Starts server (local) or exports handler (Lambda)
│   ├── router.ts               # Registers all module routers
│
│   ├── config/                 # App configuration
│   │   ├── index.ts            # Loads and exports config
│   │   ├── config.schema.ts    # Zod/Yup validation schema
│   │   └── config.types.ts     # Type definitions
│
│   ├── core/                   # Infrastructure layer
│   │   ├── db/                 # Database setup (TypeORM)
│   │   │   ├── connection.ts
│   │   │   └── migrations/
│   │   ├── redis/              # Redis client setup
│   │   ├── logger/             # Logging utilities (Pino/Winston)
│   │   ├── middleware/         # Global middlewares (CORS, error handler)
│   │   ├── errors/             # Custom error classes
│   │   └── di/                 # (Optional) DI helpers
│
│   ├── modules/                # Modular business domains
│   │
│   │   ├── auth/               # Authentication Module
│   │   │   ├── controllers/    # Route handlers
│   │   │   ├── services/       # Auth logic
│   │   │   ├── models/         # TypeORM entities (User, Role, etc.)
│   │   │   ├── middleware/     # Auth guards (JWT, RBAC)
│   │   │   ├── types.ts        # DTO

s, interfaces, enums
│   │   │   ├── routes.ts       # Auth routes (Express.Router)
│   │   │   └── index.ts        # Entry point (exports router, config)
│   │
│   │   ├── properties/         # Property Management
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   ├── repository/
│   │   │   ├── routes.ts
│   │   │   └── index.ts
│   │
│   │   ├── booking/            # Booking Logic
│   │   │   └── ...
│   │
│   │   ├── messaging/          # Real-time communication
│   │   └── ticketing/          # Support system
│
│   ├── shared/                 # Shared logic across modules
│   │   ├── utils/              # Pure functions
│   │   ├── validators/         # Input validation (Zod)
│   │   ├── constants/          # App-wide constants
│   │   ├── enums/              # Shared enums
│   │   └── decorators/         # Optional request decorators
│
│   ├── interfaces/             # Global TypeScript interfaces
│   │   └── env.d.ts            # Extended NodeJS.ProcessEnv
│
├── tests/                      # Unit, integration, and E2E tests
│   ├── auth/
│   ├── booking/
│   └── setup/                  # Global test bootstrap
│       ├── test-env.ts
│       └── mocks/
│
├── scripts/                    # CLI tools, migrations, seeders
│   ├── migrate.ts
│   └── seed.ts
│
├── .env                        # Local development env vars
├── .env.example                # Sample .env file
├── tsconfig.json               # TypeScript compiler config
├── package.json
├── jest.config.js              # Jest setup
├── serverless.yml              # AWS Lambda deployment config (optional)
├── README.md
```

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with required environment variables
4. Run the development server:
   ```bash
   npm run dev
   ```

## Deployment

### Local Development

```bash
# Development mode
npm run dev

# Production mode
npm run prod

# Serverless (AWS Lambda)
npm run serverless
```

### AWS Lambda

```bash
# Build and deploy to AWS Lambda
npm run serverless:prod
```

## Testing

The project includes:
- Unit tests
- Integration tests
- Coverage reporting

```bash
# Run tests
npm test

# Watch mode
npm test:watch

# Coverage
npm test:coverage
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For support, please open an issue in the GitHub repository.

## Security

If you discover any security issues, please contact the maintainers directly.