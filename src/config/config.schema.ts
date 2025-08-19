import { z } from 'zod';

export const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),

  // Database
  DATABASE_TYPE: z.enum(['mysql', 'postgres', 'sqlite', 'aurora']).default('sqlite'),
  DB_HOST: z.string().optional(),
  DB_PORT: z.coerce.number().optional(),
  DB_USERNAME: z.string().optional(),
  DB_PASSWORD: z.string().optional(),
  DB_NAME: z.string().default('node_starter'),
  SQLITE_POOL_SIZE: z.coerce.number().default(1),

  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().transform(val => {
    // Parse the time string to milliseconds
    const timeUnits = {
      s: 1000,
      m: 60000,
      h: 3600000,
      d: 86400000
    } as const;
    
    const unit = val.slice(-1) as keyof typeof timeUnits;
    const number = parseInt(val.slice(0, -1));
    
    if (isNaN(number)) {
      throw new Error('Invalid JWT expiration format');
    }
    
    return number * timeUnits[unit];
  }).default(() => 86400000), // 24 hours in milliseconds

  // Redis
  REDIS_HOST: z.string().optional(),
  REDIS_PORT: z.coerce.number().optional(),
  REDIS_PASSWORD: z.string().optional(),

  // AWS
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),

  // CORS
  CORS_ORIGIN: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export const validateEnv = () => {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    console.error('❌ Invalid environment variables:', result.error.format());
    process.exit(1);
  }

  return result.data;
};
