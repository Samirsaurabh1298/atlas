import { afterEach, describe, expect, it, vi } from "vitest"
import { workableProvider } from "./WorkableProvider"

const SAMPLE_MARKDOWN = `# Software Development Engineer-II (Frontend)

> Innovaccer Analytics · Noida, India · Full-time · Posted 2026-06-08

**Workplace:** on_site

## Description

### What You Need

-   4-6 years of full-stack development experience with React and JavaScript.
-   Familiarity with cloud platforms (AWS/Azure).

## Apply

[Apply at Innovaccer Analytics](https://apply.workable.com/innovaccer-analytics/j/01BC717B2A/apply)
`

describe("workableProvider.matches", () => {
  it("matches an apply.workable.com job URL", () => {
    expect(
      workableProvider.matches(new URL("https://apply.workable.com/innovaccer-analytics/j/01BC717B2A"))
    ).toBe(true)
  })

  it("does not match unrelated hosts", () => {
    expect(workableProvider.matches(new URL("https://example.com/careers/123456"))).toBe(false)
  })

  it("does not match apply.workable.com URLs without a /j/:id path", () => {
    expect(workableProvider.matches(new URL("https://apply.workable.com/innovaccer-analytics"))).toBe(false)
  })
})

describe("workableProvider.fetchJobPosting", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("fetches the bot-facing markdown version and parses title/company/location hints from it", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => SAMPLE_MARKDOWN })
    vi.stubGlobal("fetch", fetchMock)

    const result = await workableProvider.fetchJobPosting(
      new URL("https://apply.workable.com/innovaccer-analytics/j/01BC717B2A")
    )

    expect(fetchMock).toHaveBeenCalledWith(
      "https://apply.workable.com/innovaccer-analytics/jobs/view/01BC717B2A.md"
    )
    expect(result.titleHint).toBe("Software Development Engineer-II (Frontend)")
    expect(result.companyHint).toBe("Innovaccer Analytics")
    expect(result.locationHint).toBe("Noida, India")
    expect(result.text).toContain("React and JavaScript")
  })

  it("throws JOB_PAGE_UNAVAILABLE when the markdown endpoint returns a non-ok status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }))

    await expect(
      workableProvider.fetchJobPosting(new URL("https://apply.workable.com/acme/j/missing"))
    ).rejects.toMatchObject({ code: "JOB_PAGE_UNAVAILABLE" })
  })

  it("throws JOB_PAGE_UNAVAILABLE when the network request itself fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(
      workableProvider.fetchJobPosting(new URL("https://apply.workable.com/acme/j/missing"))
    ).rejects.toMatchObject({ code: "JOB_PAGE_UNAVAILABLE" })
  })

  it("throws UNSUPPORTED_JOB_SITE when the markdown response is too short to be a real posting", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => "# Empty" }))

    await expect(
      workableProvider.fetchJobPosting(new URL("https://apply.workable.com/acme/j/thin"))
    ).rejects.toMatchObject({ code: "UNSUPPORTED_JOB_SITE" })
  })
})
