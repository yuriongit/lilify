import { createClient } from "redis"

const redisUrl = process.env.REDIS_URL

export const redisClient = createClient({
  url: redisUrl,
  socket: {
    connectTimeout: 2000,
    // The cache is optional. Do not retry forever when Redis is unreachable,
    // otherwise serverless invocations hang until the function times out.
    reconnectStrategy: false,
  },
})

redisClient.on("error", (err) => console.error("Redis Client Error", err))

let connectPromise: Promise<boolean> | null = null
let unavailableUntil = 0
const RETRY_COOLDOWN_MS = 60_000

/**
 * Connects lazily and never blocks startup for longer than the socket timeout.
 * Returns false when Redis is not configured or unreachable.
 */
export const connectRedis = (): Promise<boolean> => {
  if (!redisUrl) return Promise.resolve(false)
  if (redisClient.isReady) return Promise.resolve(true)
  if (Date.now() < unavailableUntil) return Promise.resolve(false)
  if (connectPromise) return connectPromise

  connectPromise = redisClient
    .connect()
    .then(() => true)
    .catch(() => {
      unavailableUntil = Date.now() + RETRY_COOLDOWN_MS
      return false
    })
    .finally(() => {
      connectPromise = null
    })

  return connectPromise
}
