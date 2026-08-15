import { z } from "zod"
import type { CandidateProfile } from "./CandidateProfile"
import type { Company } from "./Company"
import type { ConfidenceBreakdown } from "./Confidence"
import type { InterviewTopicPrediction } from "./InterviewTopicPrediction"
import type { Job } from "./Job"
import type { PreparationIntelligence } from "./PreparationIntelligence"
import type { PreparationRoadmap } from "./PreparationRoadmap"
import type { Resume } from "./Resume"
import type { Recommendation } from "./Recommendation"
import type { SkillEvidence } from "./SkillMatch"
import type { TransferableSkill } from "./TransferableSkill"

export const OverallFitSchema = z.enum(["strong", "good", "moderate", "weak"])
export type OverallFit = z.infer<typeof OverallFitSchema>

export const GapPrioritySchema = z.enum(["critical", "important", "nice-to-have"])
export type GapPriority = z.infer<typeof GapPrioritySchema>

export interface Gap {
  category: string
  detail: string
  priority: GapPriority
}

export interface OpportunityAnalysis {
  company: Company
  job: Job
  resume: Resume
  recommendation: Recommendation
  overallFit: OverallFit
  strengths: string[]
  missingSkills: Gap[]
  preparationEffort: string
  prepTime: string
  interviewRounds: string
  nextBestAction: string[]
  skillEvidence: SkillEvidence[]
  confidenceBreakdown: ConfidenceBreakdown
  transferableSkills: TransferableSkill[]
  preparationRoadmap: PreparationRoadmap
  interviewTopics: InterviewTopicPrediction[]
  preparationIntelligence: PreparationIntelligence
}

export interface OpportunityComparisonInput {
  resume: Resume
  candidateProfile: CandidateProfile
  job: Job
  company: Company
}
