import { afterEach, describe, expect, it, vi } from "vitest"
import { fetchJobPosting } from "./fetchJobPosting"

describe("fetchJobPosting", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("throws INVALID_URL for a malformed URL", async () => {
    await expect(fetchJobPosting("not-a-url")).rejects.toMatchObject({ code: "INVALID_URL" })
  })

  it("routes Greenhouse URLs to the Greenhouse provider", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ title: "Engineer", location: { name: "Remote" }, content: "<p>Do things.</p>" })
      })
    )

    const result = await fetchJobPosting("https://boards.greenhouse.io/acme-corp/jobs/123456")
    expect(result.titleHint).toBe("Engineer")
  })

  it("falls back to the generic HTML provider for anything else", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => `<html><body>${"Generic career page content goes here. ".repeat(5)}</body></html>`
      })
    )

    const result = await fetchJobPosting("https://example.com/careers/42")
    expect(result.text).toContain("Generic career page content")
  })
})
