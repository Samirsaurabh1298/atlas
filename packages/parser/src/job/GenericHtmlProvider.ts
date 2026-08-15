import * as cheerio from "cheerio"
import { AnalysisError } from "@atlas/shared"
import type { JobPageContent, JobProvider } from "./JobProvider"

const MIN_READABLE_TEXT_LENGTH = 100
const FETCH_TIMEOUT_MS = 10_000

// Some ATS platforms (confirmed on jobs.ebayinc.com's Phenom People-hosted careers site) respond
// 200 with a short "this posting is gone" placeholder for EVERY job fetched via plain HTTP — real
// or expired — because the actual content only ever loads client-side after JS executes; a plain
// fetch() never runs it, so this text isn't evidence the specific posting expired, only that this
// site can't be read without a JS-executing fetch. That placeholder still clears
// MIN_READABLE_TEXT_LENGTH, so without this check it would reach the AI as if it were real job
// content, producing an ungrounded, garbage recommendation instead of a clear, honest error.
// Checked only against the START of the extracted text, since that's where these banners appear —
// matching later in a real, lengthy job description would risk a false positive.
const UNREADABLE_PLACEHOLDER_PATTERN =
  /no longer available|position has (already )?been filled|posting has expired|job has (been )?closed|this job is closed/i
const UNREADABLE_PLACEHOLDER_CHECK_WINDOW = 300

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

    if (UNREADABLE_PLACEHOLDER_PATTERN.test(text.slice(0, UNREADABLE_PLACEHOLDER_CHECK_WINDOW))) {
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
