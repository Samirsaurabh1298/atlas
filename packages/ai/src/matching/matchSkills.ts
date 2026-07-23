import type { CandidateProfile, Job } from "@atlas/shared"
import { debugLog } from "../debug/debugLog"
import { buildSkillPools, normalizeAndAlias, type SkillPools } from "./buildSkillPools"
import { categorize } from "./skillCategories"
import type { MatchTier, SkillComparison } from "./types"

function tierSkill(skill: string, pools: SkillPools): MatchTier {
  const normalized = normalizeAndAlias(skill)

  if (pools.primary.has(normalized)) {
    return "strong"
  }
  if (pools.secondary.has(normalized)) {
    return "partial"
  }
  const category = categorize(normalized)
  return category && pools.byCategory.has(category) ? "weak" : "missing"
}

export function matchSkills(candidateProfile: CandidateProfile, job: Job): SkillComparison[] {
  debugLog("Parsed Resume Skills", {
    primaryTechnologies: candidateProfile.primaryTechnologies,
    secondaryTechnologies: candidateProfile.secondaryTechnologies,
    frameworks: candidateProfile.frameworks,
    backendSkills: candidateProfile.backendSkills,
    frontendSkills: candidateProfile.frontendSkills,
    cloud: candidateProfile.cloud,
    testing: candidateProfile.testing,
    databases: candidateProfile.databases
  })
  debugLog("Parsed Job Skills", {
    requiredSkills: job.requiredSkills,
    preferredSkills: job.preferredSkills
  })

  const pools = buildSkillPools(candidateProfile)

  debugLog("Normalized Skills", {
    primaryPool: [...pools.primary.keys()],
    secondaryPool: [...pools.secondary.keys()],
    requiredSkillsNormalized: job.requiredSkills.map((skill) => ({ skill, normalized: normalizeAndAlias(skill) }))
  })

  const comparisons = job.requiredSkills.map((skill) => ({ skill, tier: tierSkill(skill, pools) }))

  debugLog("Skill Match Matrix", comparisons)

  return comparisons
}

// Tiers the job's PREFERRED (not required) skills the same way — used by the Confidence Engine's
// "technology overlap" factor and by gap prioritization, never fed into the recommendation prompt.
export function matchPreferredSkills(candidateProfile: CandidateProfile, job: Job): SkillComparison[] {
  const pools = buildSkillPools(candidateProfile)
  return job.preferredSkills.map((skill) => ({ skill, tier: tierSkill(skill, pools) }))
}
