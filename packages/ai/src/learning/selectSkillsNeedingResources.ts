import type { SkillComparison } from "../matching/types"

const MAX_SKILLS_WITH_RESOURCES = 3
const TIER_SEVERITY: Record<SkillComparison["tier"], number> = { missing: 0, weak: 1, partial: 2, strong: 3 }

// Learning Resources are keyed off skill-comparison tiers that are already known deterministically
// before the recommendation Groq call even resolves — no need to wait for the AI's gap list, which
// is what lets Call A run fully in parallel with the recommendation call.
export function selectSkillsNeedingResources(requiredComparisons: SkillComparison[]): string[] {
  return requiredComparisons
    .filter((comparison) => comparison.tier === "missing" || comparison.tier === "weak")
    .sort((a, b) => TIER_SEVERITY[a.tier] - TIER_SEVERITY[b.tier])
    .slice(0, MAX_SKILLS_WITH_RESOURCES)
    .map((comparison) => comparison.skill)
}
