import "dotenv/config"
import Fastify from "fastify"
import multipart from "@fastify/multipart"
import { analyzeRoute } from "./routes/analyze"

const PORT = Number(process.env.PORT) || 4000

export function buildServer() {
  const fastify = Fastify({ logger: process.env.NODE_ENV !== "test" })
  fastify.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB, matches the resume upload limit in apps/web
  })
  fastify.register(analyzeRoute)
  return fastify
}

async function start() {
  const fastify = buildServer()
  try {
    await fastify.listen({ port: PORT })
  } catch (error) {
    fastify.log.error(error)
    process.exit(1)
  }
}

if (process.env.NODE_ENV !== "test") {
  start()
}
