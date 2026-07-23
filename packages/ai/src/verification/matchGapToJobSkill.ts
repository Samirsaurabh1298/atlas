import type { Job } from "@atlas/shared"
import { tokenize, tokensOverlap } from "./textOverlap"

export interface JobSkillMatch {
  skill: string
  source: "required" | "preferred"
}

// Normalized token-overlap match — shared by gap prioritization (which job field/tier a gap traces
// to) and recommendation verification (whether a claimed gap actually originates from the job).
export function matchGapToJobSkill(gapCategory: string, job: Job): JobSkillMatch | null {
  const gapTokens = tokenize(gapCategory)
  if (gapTokens.size === 0) {
    return null
  }

  for (const skill of job.requiredSkills) {
    if (tokensOverlap(gapTokens, tokenize(skill))) {
      return { skill, source: "required" }
    }
  }
  for (const skill of job.preferredSkills) {
    if (tokensOverlap(gapTokens, tokenize(skill))) {
      return { skill, source: "preferred" }
    }
  }
  return null
}
