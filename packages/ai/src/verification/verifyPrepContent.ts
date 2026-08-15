import type { Job } from "@atlas/shared"
import type { RawPrepContent } from "../validation/rawPrepContentSchema"
import type { GroundingIssue } from "./buildGroundingCorrectivePrompt"
import { textOverlaps } from "./textOverlap"

export interface VerificationResult {
  valid: boolean
  issues: GroundingIssue[]
}

// Behavioral questions are generic, well-known interview practice — they aren't factual claims
// about this job, so they're exempt from the topical-overlap check (unlike every other category).
const GROUNDED_CATEGORIES = new Set(["Technical", "System Design", "Coding", "Company-specific"])

function jobContextText(job: Job, companyName: string): string {
  return [companyName, job.title, job.industry, ...job.requiredSkills, ...job.preferredSkills, ...job.responsibilities].join(
    " "
  )
}

// Deterministic grounding check for Call A (interview questions + learning resources) — no AI
// involved, mirrors verifyRecommendation.ts's token-overlap technique.
export function verifyPrepContent(
  raw: RawPrepContent,
  job: Job,
  companyName: string,
  skillsNeedingResources: string[]
): VerificationResult {
  const issues: GroundingIssue[] = []
  const contextText = jobContextText(job, companyName)

  raw.interviewQuestions.forEach((question, index) => {
    if (!GROUNDED_CATEGORIES.has(question.category)) return
    if (!textOverlaps(question.question, contextText)) {
      issues.push({
        field: "interviewQuestion",
        index,
        reason: `"${question.question}" (${question.category}) doesn't trace to anything in the job context.`
      })
    }
  })

  if (raw.learningResources.length !== skillsNeedingResources.length) {
    issues.push({
      field: "learningResources",
      index: 0,
      reason: `Expected resources for exactly ${skillsNeedingResources.length} skill(s) (${JSON.stringify(skillsNeedingResources)}), got ${raw.learningResources.length}.`
    })
  } else {
    raw.learningResources.forEach((entry, index) => {
      if (entry.skill !== skillsNeedingResources[index]) {
        issues.push({
          field: "learningResource",
          index,
          reason: `Expected resources for "${skillsNeedingResources[index]}" at position ${index + 1}, got "${entry.skill}".`
        })
      }
    })
  }

  return { valid: issues.length === 0, issues }
}
