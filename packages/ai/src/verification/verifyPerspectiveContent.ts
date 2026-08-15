import type { CandidateProfile, Job } from "@atlas/shared"
import type { RawPerspectiveContent } from "../validation/rawPerspectiveContentSchema"
import type { GroundingIssue } from "./buildGroundingCorrectivePrompt"
import { textOverlaps } from "./textOverlap"

export interface VerificationResult {
  valid: boolean
  issues: GroundingIssue[]
}

const CANDIDATE_TEXT_FIELDS = [
  "previousCompanies",
  "education",
  "primaryTechnologies",
  "secondaryTechnologies",
  "frameworks",
  "backendSkills",
  "frontendSkills",
  "cloud",
  "testing",
  "databases",
  "architecture",
  "leadership",
  "openSource",
  "domainExperience",
  "projects",
  "certifications"
] as const

// Deliberately tight: only claims that read as time-relative are rejected — Atlas has no live data
// feed, so "recently"/"this year"/etc. can never be verified and must never reach the user.
const TIME_RELATIVE_PATTERN =
  /\b(recently|this year|last year|this month|last month|this quarter|last quarter|nowadays|as of \d{4}|in the past (few )?(months|weeks))\b/i

function candidateProfileText(candidateProfile: CandidateProfile): string {
  const arrayText = CANDIDATE_TEXT_FIELDS.flatMap((field) => candidateProfile[field]).join(" ")
  return [candidateProfile.currentRole, `${candidateProfile.yearsOfExperience} years`, arrayText].join(" ")
}

function jobContextText(job: Job): string {
  return [job.title, job.industry, ...job.requiredSkills, ...job.preferredSkills, ...job.responsibilities].join(" ")
}

// Deterministic grounding check for Call B (recruiter/hiring-manager perspective, resume
// optimization, company research) — no AI involved, mirrors verifyRecommendation.ts's technique.
// "confidenceBuilders", "reasoning", "wouldInterview", and "questionsTheyWouldAsk" are exempt —
// they're forward-looking advice or synthesized opinion, not factual claims to ground.
export function verifyPerspectiveContent(
  raw: RawPerspectiveContent,
  candidateProfile: CandidateProfile,
  job: Job
): VerificationResult {
  const issues: GroundingIssue[] = []
  const combinedText = `${candidateProfileText(candidateProfile)} ${jobContextText(job)}`

  raw.recruiterPerspective.concerns.forEach((concern, index) => {
    if (!textOverlaps(concern, combinedText)) {
      issues.push({ field: "recruiterConcern", index, reason: `"${concern}" doesn't trace to the resume or job.` })
    }
  })
  raw.recruiterPerspective.strengths.forEach((strength, index) => {
    if (!textOverlaps(strength, combinedText)) {
      issues.push({ field: "recruiterStrength", index, reason: `"${strength}" doesn't trace to the resume or job.` })
    }
  })

  raw.hiringManagerPerspective.concerns.forEach((concern, index) => {
    if (!textOverlaps(concern, combinedText)) {
      issues.push({ field: "hiringManagerConcern", index, reason: `"${concern}" doesn't trace to the resume or job.` })
    }
  })
  raw.hiringManagerPerspective.strengths.forEach((strength, index) => {
    if (!textOverlaps(strength, combinedText)) {
      issues.push({ field: "hiringManagerStrength", index, reason: `"${strength}" doesn't trace to the resume or job.` })
    }
  })

  raw.resumeOptimization.forEach((suggestion, index) => {
    if (!textOverlaps(suggestion.suggestion, combinedText) && !textOverlaps(suggestion.rationale, combinedText)) {
      issues.push({
        field: "resumeOptimization",
        index,
        reason: `"${suggestion.suggestion}" doesn't trace to the resume or job.`
      })
    }
  })

  const companyResearchText = [
    raw.companyResearch.overview,
    raw.companyResearch.engineeringCulture,
    raw.companyResearch.productsAndFocus,
    raw.companyResearch.whatToExpectInInterviews
  ].join(" ")
  if (TIME_RELATIVE_PATTERN.test(companyResearchText)) {
    issues.push({
      field: "companyResearch",
      index: 0,
      reason: "Company research must never use time-relative language (\"recently,\" \"this year,\" etc.) — Atlas has no live data feed to verify it."
    })
  }

  return { valid: issues.length === 0, issues }
}
