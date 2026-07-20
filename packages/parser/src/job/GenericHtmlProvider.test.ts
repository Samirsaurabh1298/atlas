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
})
