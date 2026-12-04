import { createClient } from "redis";

type RedisClient = ReturnType<typeof createClient>;

let client: RedisClient | null = null;

// connect once and reuse the same connection for every request
export async function getRedis(): Promise<RedisClient> {
  if (client && client.isOpen) return client;

  client = createClient({ url: process.env.REDIS_URL });
  client.on("error", (err) => console.error("Redis error", err));
  await client.connect();

  return client;
}

// used by the tests to close the connection when they finish
export async function closeRedis() {
  if (client && client.isOpen) await client.quit();
  client = null;
}
