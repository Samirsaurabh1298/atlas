import { afterEach, describe, expect, it, vi } from "vitest"
import { POST } from "./route"

describe("POST /api/analyze proxy", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it("forwards the request to API_INTERNAL_URL and streams the response back", async () => {
    vi.stubEnv("API_INTERNAL_URL", "http://internal-api.test")
    const upstreamBody = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"type":"result"}\n'))
        controller.close()
      }
    })
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(upstreamBody, { status: 200, headers: { "content-type": "application/x-ndjson" } })
    )
    vi.stubGlobal("fetch", fetchMock)

    const request = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "content-type": "multipart/form-data; boundary=abc123" },
      body: "fake multipart body"
    })

    const response = await POST(request)

    expect(fetchMock).toHaveBeenCalledWith(
      "http://internal-api.test/analyze",
      expect.objectContaining({
        method: "POST",
        headers: { "content-type": "multipart/form-data; boundary=abc123" }
      })
    )
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("application/x-ndjson")
    expect(await response.text()).toBe('{"type":"result"}\n')
  })

  it("defaults to http://localhost:4000 when API_INTERNAL_URL is not set", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    vi.stubGlobal("fetch", fetchMock)

    await POST(new Request("http://localhost/api/analyze", { method: "POST", body: "x" }))

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:4000/analyze", expect.anything())
  })
})
