import type { ConfidenceValue, OpportunityAnalysis, OpportunityComparisonInput, OverallFit } from "@atlas/shared"
import type { RawRecommendation } from "../validation/rawRecommendationSchema"

// These thresholds are our own reasonable defaults (not dictated by the AI's contract) — easy to
// retune if real Groq output skews differently than expected.
function bandConfidence(confidence: number): ConfidenceValue {
  if (confidence >= 80) return "high"
  if (confidence >= 55) return "medium"
  return "low"
}

function bandOverallFit(confidence: number): OverallFit {
  if (confidence >= 85) return "strong"
  if (confidence >= 65) return "good"
  if (confidence >= 45) return "moderate"
  return "weak"
}

export function mapToOpportunityAnalysis(
  raw: RawRecommendation,
  input: OpportunityComparisonInput
): OpportunityAnalysis {
  return {
    company: input.company,
    job: input.job,
    resume: input.resume,
    recommendation: {
      value: raw.recommendation === "Apply" ? "apply" : "skip",
      confidence: bandConfidence(raw.confidence),
      reasoning: raw.summary
    },
    overallFit: bandOverallFit(raw.confidence),
    strengths: raw.strengths,
    missingSkills: raw.gaps,
    preparationEffort: raw.applicationEffort.level,
    prepTime: raw.applicationEffort.prepTime,
    interviewRounds: raw.applicationEffort.interviewRounds,
    nextBestAction: raw.nextActions
  }
}
