# Enterprise Node.js Starter

A modular, enterprise-grade Node.js starter project using TypeScript, Express, TypeORM, and SQLite.

## Features

- TypeScript with strict type checking
- Express.js web framework
- TypeORM for database operations
- SQLite database support
- JWT authentication
- Jest testing framework
- AWS Lambda deployment ready
- Environment-based configuration
- Modular architecture

## Prerequisites

- Node.js 18+
- npm or yarn
- SQLite (for local development)

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd enterprise-nodejs-starter
```

2. Install dependencies:
```bash
npm install
```

3. Copy `.env.example` to `.env` and configure your environment variables:
```bash
cp .env.example .env
```

4. Run database migrations:
```bash
npm run migrate
```

5. Start the development server:
```bash
npm run dev
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build the project
- `npm start` - Start production server
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run migrate` - Run database migrations
- `npm run db:generate` - Generate database migrations
- `npm run serverless:offline` - Start serverless offline development
- `npm run serverless:deploy` - Deploy to AWS Lambda

## Database Configuration

The project supports multiple database types through environment variables:

- SQLite (default)
- MySQL
- PostgreSQL
- Aurora

Set the `DATABASE_TYPE` environment variable to switch between databases.

## API Documentation

### Authentication

#### POST /auth/login
Login endpoint that returns a JWT token.

Request:
```typescript
{
  email: string;
  password: string;
}
```

Response:
```typescript
{
  token: string;
  user: {
    id: number;
    email: string;
  }
}
```

## Testing

The project uses Jest for testing. Run tests with:
```bash
npm test
```

## Deployment

The project is configured for AWS Lambda deployment using Serverless Framework.

To deploy:
```bash
npm run serverless:deploy
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT
