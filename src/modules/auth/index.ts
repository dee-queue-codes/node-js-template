// src/modules/auth/index.ts
import type { DataSource } from 'typeorm';
import type { Redis } from 'ioredis';
import { buildAuthRouter } from './routes/auth.routes.js';

export function authModule(ds: DataSource, redis: Redis) {
  return buildAuthRouter(ds, redis);
}
