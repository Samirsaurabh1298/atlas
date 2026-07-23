import type { Gap, GapPriority, Job } from "@atlas/shared"
import type { MatchTier, SkillComparison } from "../matching/types"
import { matchGapToJobSkill, type JobSkillMatch } from "../verification/matchGapToJobSkill"

function findTier(skill: string, comparisons: SkillComparison[]): MatchTier | null {
  return comparisons.find((c) => c.skill === skill)?.tier ?? null
}

function determinePriority(
  match: JobSkillMatch | null,
  requiredComparisons: SkillComparison[],
  preferredComparisons: SkillComparison[]
): GapPriority {
  if (!match) {
    return "nice-to-have"
  }

  const tier =
    match.source === "required" ? findTier(match.skill, requiredComparisons) : findTier(match.skill, preferredComparisons)

  if (match.source === "required" && tier === "missing") return "critical"
  if (match.source === "required" && tier === "weak") return "important"
  if (match.source === "preferred" && tier === "missing") return "important"
  return "nice-to-have"
}

// Deterministic, not AI-assigned — the inputs (which job field a gap traces to, and its match
// tier) are already computed ground truth, so a hallucination-proof ranking is strictly better.
export function prioritizeGaps(
  gaps: Omit<Gap, "priority">[],
  requiredComparisons: SkillComparison[],
  preferredComparisons: SkillComparison[],
  job: Job
): Gap[] {
  return gaps.map((gap) => ({
    ...gap,
    priority: determinePriority(matchGapToJobSkill(gap.category, job), requiredComparisons, preferredComparisons)
  }))
}
