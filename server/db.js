import { mkdir } from 'node:fs/promises';
import mongoose from 'mongoose';

// With MONGODB_URI, connect to it (for example MongoDB Atlas).
// Without, run a private MongoDB that keeps its files in .data/
export async function connect(uri) {
  if (uri) {
    await mongoose.connect(uri);
    return { local: false, stop: () => mongoose.disconnect() };
  }
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = new URL('../.data', import.meta.url).pathname;
  await mkdir(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({
    instance: {
      dbPath: decodeURIComponent(dbPath),
      storageEngine: 'wiredTiger',
      args: ['--wiredTigerCacheSizeGB', '0.25'], // small enough for a free server
    },
  });
  await mongoose.connect(server.getUri('agrobid'));
  return {
    local: true,
    stop: async () => {
      await mongoose.disconnect();
      await server.stop({ doCleanup: false });
    },
  };
}
