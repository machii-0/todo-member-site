
import { createClient } from "redis";

const globalForRedis = globalThis as unknown as {
  redis: ReturnType<typeof createClient> | undefined;
  redisConnectPromise: Promise<void> | undefined;
};

const redis =
  globalForRedis.redis ??
  createClient({
    url: process.env.REDIS_URL,
  });

redis.on("error", (error) => {
  console.error("Redis Client Error:", error);
});

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

export async function getRedisClient() {
  if (!redis.isOpen) {
    globalForRedis.redisConnectPromise ??= redis
      .connect()
      .then(() => undefined)
      .catch((error) => {
        globalForRedis.redisConnectPromise = undefined;
        throw error;
      });

    await globalForRedis.redisConnectPromise;
  }

  return redis;
}
