import { afterEach, describe, expect, it, vi } from "vitest"
import { greenhouseProvider } from "./GreenhouseProvider"

describe("greenhouseProvider.matches", () => {
  it("matches boards.greenhouse.io job URLs", () => {
    expect(greenhouseProvider.matches(new URL("https://boards.greenhouse.io/acme-corp/jobs/123456"))).toBe(true)
  })

  it("matches job-boards.greenhouse.io job URLs", () => {
    expect(greenhouseProvider.matches(new URL("https://job-boards.greenhouse.io/acme-corp/jobs/123456"))).toBe(true)
  })

  it("does not match unrelated hosts", () => {
    expect(greenhouseProvider.matches(new URL("https://example.com/careers/123456"))).toBe(false)
  })

  it("does not match greenhouse.io URLs without a /jobs/:id path", () => {
    expect(greenhouseProvider.matches(new URL("https://boards.greenhouse.io/acme-corp"))).toBe(false)
  })
})

describe("greenhouseProvider.fetchJobPosting", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("fetches structured data from Greenhouse's public JSON API and strips HTML from the description", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        title: "Senior Backend Engineer",
        location: { name: "Remote" },
        content: "<p>Build <strong>distributed systems</strong>.</p>"
      })
    })
    vi.stubGlobal("fetch", fetchMock)

    const result = await greenhouseProvider.fetchJobPosting(new URL("https://boards.greenhouse.io/acme-corp/jobs/123456"))

    expect(fetchMock).toHaveBeenCalledWith(
      "https://boards-api.greenhouse.io/v1/boards/acme-corp/jobs/123456?content=true"
    )
    expect(result.titleHint).toBe("Senior Backend Engineer")
    expect(result.locationHint).toBe("Remote")
    expect(result.companyHint).toBe("Acme Corp")
    expect(result.text).toContain("Build distributed systems.")
    expect(result.text).not.toContain("<p>")
  })

  it("throws JOB_PAGE_UNAVAILABLE when the Greenhouse API call returns a non-ok status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 404 })
    )

    await expect(
      greenhouseProvider.fetchJobPosting(new URL("https://boards.greenhouse.io/acme-corp/jobs/999999"))
    ).rejects.toMatchObject({ code: "JOB_PAGE_UNAVAILABLE" })
  })

  it("throws JOB_PAGE_UNAVAILABLE when the network request itself fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(
      greenhouseProvider.fetchJobPosting(new URL("https://boards.greenhouse.io/acme-corp/jobs/999999"))
    ).rejects.toMatchObject({ code: "JOB_PAGE_UNAVAILABLE" })
  })
})
