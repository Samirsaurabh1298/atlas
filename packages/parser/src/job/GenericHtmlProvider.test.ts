import { afterEach, describe, expect, it, vi } from "vitest"
import { genericHtmlProvider } from "./GenericHtmlProvider"

describe("genericHtmlProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("always matches (it's the fallback provider)", () => {
    expect(genericHtmlProvider.matches(new URL("https://example.com/careers/123"))).toBe(true)
  })

  it("cleans script/style/nav content and extracts visible text plus title/company hints", async () => {
    const html = `
      <html>
        <head>
          <title>Senior Engineer - Acme</title>
          <meta property="og:site_name" content="Acme Corp" />
          <style>.hidden { display: none; }</style>
        </head>
        <body>
          <nav>Home | Careers</nav>
          <script>console.log("tracking")</script>
          <main>${"We are looking for a Senior Engineer to join our growing team. ".repeat(4)}</main>
        </body>
      </html>
    `
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, text: async () => html })
    )

    const result = await genericHtmlProvider.fetchJobPosting(new URL("https://example.com/careers/123"))

    expect(result.titleHint).toBe("Senior Engineer - Acme")
    expect(result.companyHint).toBe("Acme Corp")
    expect(result.text).toContain("We are looking for a Senior Engineer")
    expect(result.text).not.toContain("tracking")
    expect(result.text).not.toContain("Home | Careers")
  })

  it("throws JOB_PAGE_UNAVAILABLE when the fetch returns a non-ok status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }))

    await expect(genericHtmlProvider.fetchJobPosting(new URL("https://example.com/careers/123"))).rejects.toMatchObject(
      { code: "JOB_PAGE_UNAVAILABLE" }
    )
  })

  it("throws JOB_PAGE_UNAVAILABLE when the network request itself fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(genericHtmlProvider.fetchJobPosting(new URL("https://example.com/careers/123"))).rejects.toMatchObject(
      { code: "JOB_PAGE_UNAVAILABLE" }
    )
  })

  it("throws UNSUPPORTED_JOB_SITE when the page has too little extractable text", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, text: async () => "<html><body>Enable JavaScript</body></html>" })
    )

    await expect(genericHtmlProvider.fetchJobPosting(new URL("https://example.com/careers/123"))).rejects.toMatchObject(
      { code: "UNSUPPORTED_JOB_SITE" }
    )
  })

  it("throws UNSUPPORTED_JOB_SITE when the page is a 200 'no longer available' placeholder", async () => {
    // Real response body from jobs.ebayinc.com, fetched for a job that was confirmed (by viewing it
    // in a real browser) to still be live — this exact placeholder comes back for EVERY job on that
    // site via plain HTTP, since real content only loads client-side after JS executes. It's
    // evidence the site can't be read this way, not that the posting is actually gone — so this
    // must map to UNSUPPORTED_JOB_SITE, never a claim of expiration we can't actually verify.
    const html =
      "<html><body>This job listing is no longer available, but we have many more. " +
      "Jobs by Location Search by Location Jobs by Category Search by Category 57d5f51e12bb4b939e47b68dd211b8c6</body></html>"
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => html }))

    await expect(genericHtmlProvider.fetchJobPosting(new URL("https://example.com/careers/123"))).rejects.toMatchObject(
      { code: "UNSUPPORTED_JOB_SITE" }
    )
  })

  it("does not flag a real, lengthy job description that happens to mention unrelated 'closed' wording later on", async () => {
    const html = `<html><body>${"We are hiring a Senior Engineer for our growing platform team. ".repeat(10)}Note: applications for a prior cohort are now closed.</body></html>`
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => html }))

    const result = await genericHtmlProvider.fetchJobPosting(new URL("https://example.com/careers/123"))
    expect(result.text).toContain("Senior Engineer")
  })
})
