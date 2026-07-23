import { afterEach, describe, expect, it, vi } from "vitest"
import { workdayProvider } from "./WorkdayProvider"

describe("workdayProvider.matches", () => {
  it("matches a myworkdayjobs.com job URL with a locale prefix and 'details' segment", () => {
    expect(
      workdayProvider.matches(
        new URL("https://jiostar.wd102.myworkdayjobs.com/en-US/JioStar/details/Software-Engineer-II_JR10487")
      )
    ).toBe(true)
  })

  it("matches a myworkdayjobs.com job URL without a locale prefix", () => {
    expect(
      workdayProvider.matches(new URL("https://acme.wd5.myworkdayjobs.com/External/details/Engineer_R-1234"))
    ).toBe(true)
  })

  it("does not match unrelated hosts", () => {
    expect(workdayProvider.matches(new URL("https://example.com/careers/123456"))).toBe(false)
  })

  it("does not match myworkdayjobs.com URLs without a job path", () => {
    expect(workdayProvider.matches(new URL("https://jiostar.wd102.myworkdayjobs.com/en-US/JioStar"))).toBe(false)
  })
})

describe("workdayProvider.fetchJobPosting", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("fetches structured data from Workday's CXS JSON API and strips HTML from the description", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        jobPostingInfo: {
          title: "Software Development Engineer II - Web",
          location: "Bengaluru",
          jobDescription: "<p>Build <strong>large-scale web platforms</strong>.</p>"
        }
      })
    })
    vi.stubGlobal("fetch", fetchMock)

    const result = await workdayProvider.fetchJobPosting(
      new URL("https://jiostar.wd102.myworkdayjobs.com/en-US/JioStar/details/Software-Development-Engineer-II---Web_JR10487")
    )

    expect(fetchMock).toHaveBeenCalledWith(
      "https://jiostar.wd102.myworkdayjobs.com/wday/cxs/jiostar/JioStar/job/Software-Development-Engineer-II---Web_JR10487"
    )
    expect(result.titleHint).toBe("Software Development Engineer II - Web")
    expect(result.locationHint).toBe("Bengaluru")
    expect(result.companyHint).toBe("Jiostar")
    expect(result.text).toContain("Build large-scale web platforms.")
    expect(result.text).not.toContain("<p>")
  })

  it("throws JOB_PAGE_UNAVAILABLE when the Workday API call returns a non-ok status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }))

    await expect(
      workdayProvider.fetchJobPosting(
        new URL("https://jiostar.wd102.myworkdayjobs.com/en-US/JioStar/details/Missing_JR00000")
      )
    ).rejects.toMatchObject({ code: "JOB_PAGE_UNAVAILABLE" })
  })

  it("throws JOB_PAGE_UNAVAILABLE when the network request itself fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(
      workdayProvider.fetchJobPosting(
        new URL("https://jiostar.wd102.myworkdayjobs.com/en-US/JioStar/details/Missing_JR00000")
      )
    ).rejects.toMatchObject({ code: "JOB_PAGE_UNAVAILABLE" })
  })

  it("throws UNSUPPORTED_JOB_SITE when the response has no jobPostingInfo", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }))

    await expect(
      workdayProvider.fetchJobPosting(
        new URL("https://jiostar.wd102.myworkdayjobs.com/en-US/JioStar/details/Missing_JR00000")
      )
    ).rejects.toMatchObject({ code: "UNSUPPORTED_JOB_SITE" })
  })
})
