import type { OpportunityAnalysis, OpportunityComparisonInput, RecommendationValue } from "@atlas/shared"
import { bandOverallFit } from "../confidence/bandConfidence"
import { calculateConfidence } from "../confidence/calculateConfidence"
import { generateSkillEvidence } from "../evidence/generateSkillEvidence"
import { prioritizeGaps } from "../gaps/prioritizeGaps"
import { calculateInterviewTopicLikelihood } from "../interview/calculateInterviewTopicLikelihood"
import type { SkillComparison } from "../matching/types"
import { buildPreparationRoadmap } from "../roadmap/buildPreparationRoadmap"
import { detectTransferableSkills } from "../transferable/detectTransferableSkills"
import type { RawRecommendation } from "../validation/rawRecommendationSchema"

export interface MapToOpportunityAnalysisMeta {
  requiredComparisons: SkillComparison[]
  preferredComparisons: SkillComparison[]
  attemptCount: number
}

// `preparationIntelligence` is deliberately omitted from this return type — it's composed
// afterward, in groqProvider.ts, once this function's output (missingSkills, interviewTopics,
// transferableSkills, preparationRoadmap) and both new Sprint 5 Groq calls are all available.
export function mapToOpportunityAnalysis(
  raw: RawRecommendation,
  input: OpportunityComparisonInput,
  meta: MapToOpportunityAnalysisMeta
): Omit<OpportunityAnalysis, "preparationIntelligence"> {
  const recommendationValue: RecommendationValue = raw.recommendation === "Apply" ? "apply" : "skip"

  const confidenceBreakdown = calculateConfidence({
    candidateProfile: input.candidateProfile,
    job: input.job,
    requiredComparisons: meta.requiredComparisons,
    preferredComparisons: meta.preferredComparisons,
    attemptCount: meta.attemptCount
  })

  const preparationRoadmap = buildPreparationRoadmap(raw.preparationRoadmap)

  // Likelihood (and its explanation) is never trusted from the AI — it's calculated from how the
  // topic's keywords actually appear in the job posting, then sorted most-likely first.
  const interviewTopics = raw.interviewTopics
    .map(({ topic }) => ({ topic, ...calculateInterviewTopicLikelihood(topic, input.job) }))
    .sort((a, b) => b.likelihood - a.likelihood)

  return {
    company: input.company,
    job: input.job,
    resume: input.resume,
    recommendation: {
      value: recommendationValue,
      confidence: confidenceBreakdown.band,
      reasoning: `${raw.recommendationExplanation.strongestEvidence} ${raw.recommendationExplanation.mostImportantGap}`
    },
    overallFit: bandOverallFit(confidenceBreakdown.score),
    strengths: raw.strengths,
    missingSkills: prioritizeGaps(raw.gaps, meta.requiredComparisons, meta.preferredComparisons, input.job),
    preparationEffort: raw.applicationEffort.level,
    prepTime: raw.applicationEffort.prepTime,
    interviewRounds: raw.applicationEffort.interviewRounds,
    nextBestAction: preparationRoadmap.tasks.map((task) => task.action),
    skillEvidence: generateSkillEvidence(meta.requiredComparisons, input.candidateProfile),
    confidenceBreakdown,
    transferableSkills: detectTransferableSkills(input.candidateProfile, input.job),
    preparationRoadmap,
    interviewTopics
  }
}
