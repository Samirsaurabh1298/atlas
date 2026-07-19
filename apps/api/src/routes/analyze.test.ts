import { beforeEach, describe, expect, it, vi } from "vitest"

const runAnalysisPipelineMock = vi.fn()

vi.mock("../pipeline/runAnalysisPipeline", () => ({
  runAnalysisPipeline: (...args: unknown[]) => runAnalysisPipelineMock(...args)
}))

const { buildServer } = await import("../index")

function buildMultipartBody(jobUrl: string, fileContent: string) {
  const boundary = "----AtlasTestBoundary"
  const body = [
    `--${boundary}`,
    'Content-Disposition: form-data; name="jobUrl"',
    "",
    jobUrl,
    `--${boundary}`,
    'Content-Disposition: form-data; name="resume"; filename="resume.pdf"',
    "Content-Type: application/pdf",
    "",
    fileContent,
    `--${boundary}--`,
    ""
  ].join("\r\n")

  return { boundary, body }
}

async function* fakeEvents(events: unknown[]) {
  for (const event of events) yield event
}

describe("POST /analyze", () => {
  beforeEach(() => {
    runAnalysisPipelineMock.mockReset()
  })

  it("streams the pipeline's NDJSON events back to the client", async () => {
    runAnalysisPipelineMock.mockReturnValue(
      fakeEvents([
        { type: "stage", stage: "reading_resume", status: "current" },
        { type: "result", data: { ok: true } }
      ])
    )

    const fastify = buildServer()
    const { boundary, body } = buildMultipartBody("https://example.com/job", "%PDF-1.4 fake content")

    const response = await fastify.inject({
      method: "POST",
      url: "/analyze",
      headers: { "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers["content-type"]).toBe("application/x-ndjson")
    const lines = response.body.trim().split("\n").map((line) => JSON.parse(line))
    expect(lines).toEqual([
      { type: "stage", stage: "reading_resume", status: "current" },
      { type: "result", data: { ok: true } }
    ])
  })

  it("returns 400 when no resume file is uploaded", async () => {
    const fastify = buildServer()

    const response = await fastify.inject({
      method: "POST",
      url: "/analyze",
      headers: { "content-type": "multipart/form-data; boundary=----empty" },
      payload: "------empty--\r\n"
    })

    expect(response.statusCode).toBe(400)
  })

  it("returns 400 when jobUrl is missing", async () => {
    const fastify = buildServer()
    const { boundary, body } = buildMultipartBody("", "%PDF-1.4 fake content")

    const response = await fastify.inject({
      method: "POST",
      url: "/analyze",
      headers: { "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body
    })

    expect(response.statusCode).toBe(400)
  })
})
