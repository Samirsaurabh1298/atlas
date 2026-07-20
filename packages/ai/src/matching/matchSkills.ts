import type { CandidateProfile, Job } from "@atlas/shared"
import { normalizeSkill } from "./normalizeSkill"
import { resolveAlias } from "./skillAliases"
import { categorize, type SkillCategory } from "./skillCategories"
import type { MatchTier, SkillComparison } from "./types"

function normalizeAndAlias(skill: string): string {
  return resolveAlias(normalizeSkill(skill))
}

function buildPool(skillLists: string[][]): Set<string> {
  return new Set(skillLists.flat().map(normalizeAndAlias))
}

// Which categories are documented as "primary/hands-on" vs "secondary/adjacent" is a tunable
// heuristic, not a hard rule — retune if real resume/job data suggests a different weighting.
export function matchSkills(candidateProfile: CandidateProfile, job: Job): SkillComparison[] {
  const primaryPool = buildPool([
    candidateProfile.primaryTechnologies,
    candidateProfile.frameworks,
    candidateProfile.backendSkills,
    candidateProfile.frontendSkills
  ])
  const secondaryPool = buildPool([
    candidateProfile.secondaryTechnologies,
    candidateProfile.cloud,
    candidateProfile.testing,
    candidateProfile.databases
  ])

  const categoryFields: Record<SkillCategory, string[]> = {
    testing: candidateProfile.testing,
    cloud: candidateProfile.cloud,
    database: candidateProfile.databases,
    frontend: candidateProfile.frontendSkills,
    backend: candidateProfile.backendSkills
  }
  const candidateCategoriesWithSkills = new Set(
    (Object.entries(categoryFields) as [SkillCategory, string[]][])
      .filter(([, skills]) => skills.length > 0)
      .map(([category]) => category)
  )

  return job.requiredSkills.map((skill) => {
    const normalized = normalizeAndAlias(skill)

    let tier: MatchTier
    if (primaryPool.has(normalized)) {
      tier = "strong"
    } else if (secondaryPool.has(normalized)) {
      tier = "partial"
    } else {
      const category = categorize(normalized)
      tier = category && candidateCategoriesWithSkills.has(category) ? "weak" : "missing"
    }

    return { skill, tier }
  })
}
