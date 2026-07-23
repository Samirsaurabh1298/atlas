import type { CandidateProfile, Job, OpportunityComparisonInput } from "@atlas/shared"
import type { RawRecommendation } from "../validation/rawRecommendationSchema"
import { matchGapToJobSkill } from "./matchGapToJobSkill"
import { textOverlaps } from "./textOverlap"

export interface VerificationIssue {
  field: "strength" | "gap" | "interviewTopic"
  index: number
  reason: string
}

export interface VerificationResult {
  valid: boolean
  issues: VerificationIssue[]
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

function candidateProfileText(candidateProfile: CandidateProfile): string {
  const arrayText = CANDIDATE_TEXT_FIELDS.flatMap((field) => candidateProfile[field]).join(" ")
  return [candidateProfile.currentRole, `${candidateProfile.yearsOfExperience} years`, arrayText].join(" ")
}

function jobContextText(job: Job): string {
  return [job.title, ...job.requiredSkills, ...job.preferredSkills, ...job.responsibilities].join(" ")
}

// Deterministic fact-check against ground truth, run before a recommendation is ever shown to the
// user — every gap must trace to the job, every strength to the candidate's profile, every
// interview topic to the job context. No AI call involved.
export function verifyRecommendation(raw: RawRecommendation, input: OpportunityComparisonInput): VerificationResult {
  const issues: VerificationIssue[] = []

  raw.gaps.forEach((gap, index) => {
    if (!matchGapToJobSkill(gap.category, input.job)) {
      issues.push({
        field: "gap",
        index,
        reason: `"${gap.category}" doesn't trace to any required or preferred skill in the job.`
      })
    }
  })

  const resumeText = candidateProfileText(input.candidateProfile)
  raw.strengths.forEach((strength, index) => {
    if (!textOverlaps(strength, resumeText)) {
      issues.push({
        field: "strength",
        index,
        reason: `"${strength}" doesn't trace to anything in the candidate's profile.`
      })
    }
  })

  const jobText = jobContextText(input.job)
  raw.interviewTopics.forEach((topic, index) => {
    if (!textOverlaps(topic.topic, jobText)) {
      issues.push({
        field: "interviewTopic",
        index,
        reason: `"${topic.topic}" doesn't trace to anything in the job context.`
      })
    }
  })

  return { valid: issues.length === 0, issues }
}
