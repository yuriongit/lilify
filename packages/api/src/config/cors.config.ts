import cors from "cors"

export const corsConfig = cors({
  origin: process.env.FRONTEND_URL,
  methods: ["POST", "GET", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
})
