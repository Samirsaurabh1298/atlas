import { AnalysisError } from "@atlas/shared"
import { greenhouseProvider } from "./GreenhouseProvider"
import { workdayProvider } from "./WorkdayProvider"
import { workableProvider } from "./WorkableProvider"
import { genericHtmlProvider } from "./GenericHtmlProvider"
import type { JobPageContent, JobProvider } from "./JobProvider"

// Tried in order; the generic fallback matches everything, so it must stay last.
// Adding a new ATS provider is just inserting it into this array before the fallback.
const JOB_PROVIDERS: JobProvider[] = [greenhouseProvider, workdayProvider, workableProvider, genericHtmlProvider]

export async function fetchJobPosting(jobUrl: string): Promise<JobPageContent> {
  let url: URL
  try {
    url = new URL(jobUrl)
  } catch {
    throw new AnalysisError("INVALID_URL")
  }

  const provider = JOB_PROVIDERS.find((candidate) => candidate.matches(url))
  if (!provider) {
    throw new AnalysisError("UNSUPPORTED_JOB_SITE")
  }

  return provider.fetchJobPosting(url)
}
