import * as cheerio from "cheerio"
import { AnalysisError } from "@atlas/shared"
import type { JobPageContent, JobProvider } from "./JobProvider"

// Workday job URLs look like /en-US/{site}/details/{jobSlug} (locale prefix optional, and some
// tenants use "job" instead of "details"). The CXS JSON API mirrors this shape as
// /wday/cxs/{tenant}/{site}/job/{jobSlug}, where {tenant} is the hostname's first label.
const JOB_PATH_PATTERN = /^\/(?:[a-z]{2}-[a-z]{2}\/)?([^/]+)\/(?:details|job)\/([^/?]+)/i

interface WorkdayJobPostingInfo {
  title: string
  location?: string
  jobDescription?: string
}

function titleCaseFromSlug(slug: string): string {
  return slug
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export const workdayProvider: JobProvider = {
  name: "Workday",

  matches(url) {
    return /(^|\.)myworkdayjobs\.com$/i.test(url.hostname) && JOB_PATH_PATTERN.test(url.pathname)
  },

  async fetchJobPosting(url): Promise<JobPageContent> {
    const match = JOB_PATH_PATTERN.exec(url.pathname)
    const site = match?.[1]
    const jobSlug = match?.[2]
    const tenant = url.hostname.split(".")[0]
    if (!site || !jobSlug || !tenant) {
      throw new AnalysisError("UNSUPPORTED_JOB_SITE")
    }

    let info: WorkdayJobPostingInfo
    try {
      const response = await fetch(`https://${url.hostname}/wday/cxs/${tenant}/${site}/job/${jobSlug}`)
      if (!response.ok) {
        throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
      }
      const body = (await response.json()) as { jobPostingInfo?: WorkdayJobPostingInfo }
      if (!body.jobPostingInfo) {
        throw new AnalysisError("UNSUPPORTED_JOB_SITE")
      }
      info = body.jobPostingInfo
    } catch (error) {
      if (error instanceof AnalysisError) {
        throw error
      }
      throw new AnalysisError("JOB_PAGE_UNAVAILABLE")
    }

    const description = info.jobDescription
      ? cheerio.load(info.jobDescription)("body").text().replace(/\s+/g, " ").trim()
      : ""

    const text = [info.title, info.location, description].filter(Boolean).join("\n\n")

    return {
      url: url.toString(),
      text,
      companyHint: titleCaseFromSlug(tenant),
      titleHint: info.title,
      locationHint: info.location
    }
  }
}
