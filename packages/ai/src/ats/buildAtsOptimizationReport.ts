import type { AtsOptimizationReport, TransferableSkill } from "@atlas/shared"
import type { SkillComparison } from "../matching/types"

// Fully deterministic — reuses the required/preferred skill comparisons already computed once
// upstream (never recomputed here) plus the existing transferable-skills list. Coverage is a
// literal, verifiable count ("9 of 14"), never a percentage, consistent with the no-fabricated-
// precision rule even though this count is real rather than AI-estimated.
export function buildAtsOptimizationReport(
  requiredComparisons: SkillComparison[],
  preferredComparisons: SkillComparison[],
  transferableSkills: TransferableSkill[]
): AtsOptimizationReport {
  const missingKeywords = requiredComparisons.filter((c) => c.tier === "missing").map((c) => c.skill)
  const highPriorityKeywords = requiredComparisons
    .filter((c) => c.tier === "missing" || c.tier === "weak")
    .map((c) => c.skill)
  const lowPriorityKeywords = preferredComparisons
    .filter((c) => c.tier === "missing" || c.tier === "weak")
    .map((c) => c.skill)
  const transferableKeywords = transferableSkills.map((skill) => skill.to)

  const matched = requiredComparisons.filter((c) => c.tier === "strong" || c.tier === "partial").length

  return {
    missingKeywords,
    highPriorityKeywords,
    lowPriorityKeywords,
    transferableKeywords,
    coverage: { matched, total: requiredComparisons.length }
  }
}
