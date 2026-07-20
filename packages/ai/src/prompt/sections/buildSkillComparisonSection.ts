import type { SkillComparison } from "../../matching/types"

const TIER_LABELS: Record<SkillComparison["tier"], string> = {
  strong: "Strong Match",
  partial: "Partial Match",
  weak: "Weak Match",
  missing: "Missing"
}

export function buildSkillComparisonSection(skillComparisons: SkillComparison[]) {
  return {
    heading: "SKILL COMPARISON (already computed deterministically — do not recompute or contradict this)",
    data: skillComparisons.map((comparison) => ({
      skill: comparison.skill,
      match: TIER_LABELS[comparison.tier]
    }))
  }
}
