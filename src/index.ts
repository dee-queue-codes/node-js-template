// Builds and exports the main router (no app.listen here)
import { Router } from 'express';
import RedisPkg, { type Redis } from 'ioredis';
import dataSource from './core/db/data-source.js';
import { authModule } from './modules/auth/index.js';

// ioredis ESM constructor shim (TS2351-safe)
type RedisCtor = new (url?: string) => Redis;
const IORedis = RedisPkg as unknown as RedisCtor;

const redisUrl = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';
const redis = new IORedis(redisUrl);

const router = Router();

// Mount modules
router.use('/auth', authModule(dataSource, redis));

// Add any other module routers here
// router.use('/properties', propertiesModule(...));

export default router;
