import {
  createShortenedUrlSchema,
  resolveShortenedUrl,
} from "@app/shared/schemas"
import { corsConfig } from "@config/cors.config"
import { createLimiter, redirectLimiter } from "@config/rate-limit.config"
import { UrlController } from "@features/urls/url.controller"
import { errorMiddleware } from "@middleware/errors/global.error"
import { validateBody } from "@middleware/validators/req-body.validator"
import { validateQuery } from "@middleware/validators/req-query.validator"
import express from "express"

const app = express()

app.use(corsConfig)
app.use(express.json())

app.post(
  "/api/lilify/v1/urls",
  createLimiter,
  validateBody(createShortenedUrlSchema),
  UrlController.shortenUrl,
)

app.get(
  "/api/lilify/v1/urls",
  redirectLimiter,
  validateQuery(resolveShortenedUrl),
  UrlController.getOriginalUrl,
)

app.use(errorMiddleware)

// Vercel runs the app as a serverless function, so only listen locally
if (!process.env.VERCEL) {
  app.listen(Number(process.env.PORT), () => {
    if (process.env.NODE_ENV === "DEVELOPMENT") {
      return console.log(
        `Development: Server up and running :)\nhttp://localhost:${process.env.PORT}`,
      )
    }
    return console.log("Production: Server up and running :)")
  })
}

export default app
