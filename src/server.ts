// Starts the HTTP server (app.listen) and initializes the DB
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import router from './index.js';
import { initializeDatabase } from './core/db/data-source.js';

async function main() {
  await initializeDatabase(); // ensure TypeORM is ready

  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/v1', router);

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, () => {
    console.log(`✅ Server listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
