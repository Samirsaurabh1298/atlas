import * as cheerio from "cheerio"
import { AnalysisError } from "@atlas/shared"
import type { JobPageContent, JobProvider } from "./JobProvider"

const MIN_READABLE_TEXT_LENGTH = 100
const FETCH_TIMEOUT_MS = 10_000

export const genericHtmlProvider: JobProvider = {
  name: "GenericHtml",

  matches() {
    return true
  },

  async fetchJobPosting(url): Promise<JobPageContent> {
    let html: string
    try {
      const response = await fetch(url.toString(), {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; AtlasBot/1.0)" }
      })
      if (!response.ok) {
        throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
      }
      html = await response.text()
    } catch (error) {
      if (error instanceof AnalysisError) {
        throw error
      }
      throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
    }

    const $ = cheerio.load(html)
    $("script, style, nav, header, footer, noscript").remove()

    const text = $("body").text().replace(/\s+/g, " ").trim()

    if (text.length < MIN_READABLE_TEXT_LENGTH) {
      throw new AnalysisError("UNSUPPORTED_JOB_SITE")
    }

    return {
      url: url.toString(),
      text,
      titleHint: $("title").first().text().trim() || undefined,
      companyHint: $('meta[property="og:site_name"]').attr("content")?.trim()
    }
  }
}
