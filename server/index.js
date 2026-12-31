import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { connect } from './db.js';
import { seedIfEmpty } from './seed.js';

if (existsSync('.env')) process.loadEnvFile('.env');
const production = process.env.NODE_ENV === 'production';
// A public demo: sample accounts anyone can use, and data that is lost on every restart.
const demo = process.env.DEMO === 'true';
const port = Number(process.env.PORT) || 3000;

for (const name of production && !demo ? ['JWT_SECRET', 'MONGODB_URI'] : []) {
  if (!process.env[name]) {
    console.error(`${name} must be set in production. See .env.example.`);
    process.exit(1);
  }
}

const db = await connect(demo ? undefined : process.env.MONGODB_URI);
if (db.local && await seedIfEmpty()) console.log('Added sample data. Logins are in server/seed.js.');

const jwtSecret = process.env.JWT_SECRET || (demo ? randomBytes(32).toString('hex') : 'local-development-only');
const app = createApp({ jwtSecret, production, demo });
const server = createServer(app);

if (production) {
  const dist = fileURLToPath(new URL('../dist', import.meta.url));
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile('index.html', { root: dist }));
} else {
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({ server: { middlewareMode: true, hmr: { server } } });
  app.use(vite.middlewares);
}

// In development, listen on this machine only: the sample passwords are public.
server.listen(port, production ? undefined : 'localhost', () => {
  console.log(`AgroBid is running at http://localhost:${port}`);
});

let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    if (stopping) return;
    stopping = true;
    server.close();
    server.closeAllConnections();
    await db.stop();
    process.exit(0);
  });
}
