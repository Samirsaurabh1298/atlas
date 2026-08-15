import type { CandidateProfile, Job, ReadinessSummary } from "@atlas/shared"
import { calculateConfidence } from "../confidence/calculateConfidence"
import type { SkillComparison } from "../matching/types"

// Simulates "gaps closed": bumps missing/weak required-skill tiers to strong, keeping everything
// else the same, then re-runs the exact same confidence formula already powering the visible
// Confidence badge — no new scoring logic, no new AI call, and only bands ever reach the UI.
function simulateGapsClosed(requiredComparisons: SkillComparison[]): SkillComparison[] {
  return requiredComparisons.map((comparison) =>
    comparison.tier === "missing" || comparison.tier === "weak" ? { ...comparison, tier: "strong" } : comparison
  )
}

export interface ReadinessSummaryInputs {
  candidateProfile: CandidateProfile
  job: Job
  requiredComparisons: SkillComparison[]
  preferredComparisons: SkillComparison[]
  attemptCount: number
}

export function buildReadinessSummary(inputs: ReadinessSummaryInputs): ReadinessSummary {
  const current = calculateConfidence(inputs)
  const potential = calculateConfidence({ ...inputs, requiredComparisons: simulateGapsClosed(inputs.requiredComparisons) })

  const explanation =
    current.band === potential.band
      ? `Closing your current gaps wouldn't meaningfully change your readiness band — ${current.explanation}`
      : `Closing your current gaps would likely move your readiness from ${current.band} to ${potential.band}, primarily by improving your skill coverage.`

  return {
    currentReadiness: current.band,
    potentialReadiness: potential.band,
    explanation
  }
}
