import type { FastifyInstance } from "fastify"
import { runAnalysisPipeline } from "../pipeline/runAnalysisPipeline"

export async function analyzeRoute(fastify: FastifyInstance) {
  fastify.post("/analyze", async (request, reply) => {
    const data = await request.file()

    if (!data) {
      reply.code(400)
      return { error: "A resume file is required." }
    }

    const jobUrlField = data.fields.jobUrl
    const jobUrl = jobUrlField && "value" in jobUrlField ? (jobUrlField.value as string) : undefined

    if (!jobUrl) {
      reply.code(400)
      return { error: "A jobUrl field is required." }
    }

    const resumeBuffer = await data.toBuffer()

    reply.hijack()
    reply.raw.writeHead(200, {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      "Transfer-Encoding": "chunked"
    })

    for await (const event of runAnalysisPipeline(resumeBuffer, data.filename, jobUrl)) {
      reply.raw.write(`${JSON.stringify(event)}\n`)
    }

    reply.raw.end()
  })
}
