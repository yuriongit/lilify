import { connectRedis, redisClient } from "@libs/clients/storage/redis.client"

export const UrlCache = {
  async get(key: string): Promise<string | null> {
    if (!(await connectRedis())) return null

    try {
      return (await redisClient.get(key)) ?? null
    } catch (err) {
      console.error("Redis GET failed", err)
      return null
    }
  },
  async set(key: string, value: string, ttlInSeconds: number): Promise<void> {
    if (!(await connectRedis())) return

    try {
      await redisClient.set(key, value, {
        expiration: {
          type: "EX",
          value: ttlInSeconds,
        },
      })
    } catch (err) {
      console.error("Redis SET failed", err)
    }
  },
}
