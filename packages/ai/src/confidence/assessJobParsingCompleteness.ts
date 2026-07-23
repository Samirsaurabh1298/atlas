import type { Job } from "@atlas/shared"

const NOT_SPECIFIED = "Not specified"

function isSpecified(value: string): boolean {
  return value.trim().length > 0 && value.trim().toLowerCase() !== NOT_SPECIFIED.toLowerCase()
}

// A rough proxy for "how much did the job posting actually tell us" — used as one input to the
// Confidence Engine, not as a judgment on the job posting itself.
export function assessJobParsingCompleteness(job: Job): number {
  const checks = [
    isSpecified(job.location),
    isSpecified(job.remoteType),
    isSpecified(job.employmentType),
    isSpecified(job.seniority),
    isSpecified(job.experienceRequired),
    job.requiredSkills.length > 0
  ]

  const populated = checks.filter(Boolean).length
  return Math.round((populated / checks.length) * 100)
}
