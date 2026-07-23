import { AnalysisError } from "@atlas/shared"
import type { JobPageContent, JobProvider } from "./JobProvider"

// Workable job pages are client-rendered, but each one publishes a markdown version specifically
// for bots/LLMs (linked from the page itself via <link rel="alternate" type="text/markdown">), at
// /{accountSlug}/jobs/view/{jobId}.md — swapping the browser's /{accountSlug}/j/{jobId} path for it
// gives us clean, pre-formatted text with no HTML scraping needed.
const JOB_PATH_PATTERN = /^\/([^/]+)\/j\/([^/?]+)/i

const MIN_READABLE_TEXT_LENGTH = 100

function parseMetaLine(text: string): { companyHint?: string; locationHint?: string } {
  const metaMatch = /^>\s*(.+)$/m.exec(text)
  if (!metaMatch) {
    return {}
  }
  const [companyHint, locationHint] = (metaMatch[1] ?? "").split("·").map((part) => part.trim())
  return { companyHint, locationHint }
}

export const workableProvider: JobProvider = {
  name: "Workable",

  matches(url) {
    return /(^|\.)apply\.workable\.com$/i.test(url.hostname) && JOB_PATH_PATTERN.test(url.pathname)
  },

  async fetchJobPosting(url): Promise<JobPageContent> {
    const match = JOB_PATH_PATTERN.exec(url.pathname)
    const slug = match?.[1]
    const jobId = match?.[2]
    if (!slug || !jobId) {
      throw new AnalysisError("UNSUPPORTED_JOB_SITE")
    }

    let text: string
    try {
      const response = await fetch(`https://${url.hostname}/${slug}/jobs/view/${jobId}.md`)
      if (!response.ok) {
        throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
      }
      text = await response.text()
    } catch (error) {
      if (error instanceof AnalysisError) {
        throw error
      }
      throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
    }

    if (text.length < MIN_READABLE_TEXT_LENGTH) {
      throw new AnalysisError("UNSUPPORTED_JOB_SITE")
    }

    const titleMatch = /^#\s+(.+)$/m.exec(text)
    const { companyHint, locationHint } = parseMetaLine(text)

    return {
      url: url.toString(),
      text,
      titleHint: titleMatch?.[1]?.trim(),
      companyHint,
      locationHint
    }
  }
}
