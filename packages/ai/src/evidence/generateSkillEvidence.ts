import type { CandidateProfile, SkillEvidence } from "@atlas/shared"
import { buildSkillPools, normalizeAndAlias } from "../matching/buildSkillPools"
import { categorize } from "../matching/skillCategories"
import type { SkillComparison } from "../matching/types"

// For a "weak" (category-adjacent, not exact) match, cite at most this many candidate entries so
// the evidence line stays a short, readable phrase rather than dumping an entire skill category.
const MAX_WEAK_EVIDENCE_ENTRIES = 3

export function generateSkillEvidence(
  comparisons: SkillComparison[],
  candidateProfile: CandidateProfile
): SkillEvidence[] {
  const pools = buildSkillPools(candidateProfile)

  return comparisons.map(({ skill, tier }) => {
    if (tier === "missing") {
      return { skill, tier, evidence: null, sourceField: null }
    }

    const normalized = normalizeAndAlias(skill)

    if (tier === "strong" || tier === "partial") {
      const pool = tier === "strong" ? pools.primary : pools.secondary
      const matched = pool.get(normalized)?.[0]
      return {
        skill,
        tier,
        evidence: matched?.raw ?? null,
        sourceField: matched?.field ?? null
      }
    }

    // weak: no exact match, but the candidate has category-adjacent experience.
    const category = categorize(normalized)
    const adjacent = category ? (pools.byCategory.get(category) ?? []) : []
    const cited = adjacent.slice(0, MAX_WEAK_EVIDENCE_ENTRIES).map((entry) => entry.raw)

    return {
      skill,
      tier,
      evidence: cited.length > 0 ? `Adjacent experience: ${cited.join(", ")}` : null,
      sourceField: adjacent[0]?.field ?? null
    }
  })
}
