import type { ConfidenceValue, OverallFit } from "@atlas/shared"

// These thresholds are our own reasonable defaults (not dictated by the AI's contract) — easy to
// retune if real data skews differently than expected.
export function bandConfidenceScore(score: number): ConfidenceValue {
  if (score >= 80) return "high"
  if (score >= 55) return "medium"
  return "low"
}

// The calculated confidence score (skill coverage, years alignment, tech overlap, etc.) is already
// an objective fit measure, independent of which way the verdict leans — unlike Sprint 3's AI
// self-reported "confidence in whichever verdict it reached," which had to be inverted for Skip to
// avoid a confident-Skip-implies-good-fit contradiction. That inversion no longer applies: the
// score itself already means "how well aligned," so it's banded directly for both verdicts.
export function bandOverallFit(score: number): OverallFit {
  if (score >= 85) return "strong"
  if (score >= 65) return "good"
  if (score >= 45) return "moderate"
  return "weak"
}
