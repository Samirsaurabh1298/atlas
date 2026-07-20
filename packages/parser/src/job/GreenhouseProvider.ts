import * as cheerio from "cheerio"
import { AnalysisError } from "@atlas/shared"
import type { JobPageContent, JobProvider } from "./JobProvider"

const JOB_PATH_PATTERN = /^\/([^/]+)\/jobs\/(\d+)/

interface GreenhouseJob {
  title: string
  location?: { name?: string }
  content?: string
}

function titleCaseFromSlug(slug: string): string {
  return slug
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export const greenhouseProvider: JobProvider = {
  name: "Greenhouse",

  matches(url) {
    return /(^|\.)greenhouse\.io$/i.test(url.hostname) && JOB_PATH_PATTERN.test(url.pathname)
  },

  async fetchJobPosting(url): Promise<JobPageContent> {
    const match = JOB_PATH_PATTERN.exec(url.pathname)
    const boardToken = match?.[1]
    const jobId = match?.[2]
    if (!boardToken || !jobId) {
      throw new AnalysisError("UNSUPPORTED_JOB_SITE")
    }

    let job: GreenhouseJob
    try {
      const response = await fetch(
        `https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs/${jobId}?content=true`
      )
      if (!response.ok) {
        throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
      }
      job = (await response.json()) as GreenhouseJob
    } catch (error) {
      if (error instanceof AnalysisError) {
        throw error
      }
      throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
    }

    const description = job.content ? cheerio.load(job.content)("body").text().replace(/\s+/g, " ").trim() : ""

    const text = [job.title, job.location?.name, description].filter(Boolean).join("\n\n")

    return {
      url: url.toString(),
      text,
      companyHint: titleCaseFromSlug(boardToken),
      titleHint: job.title,
      locationHint: job.location?.name
    }
  }
}
