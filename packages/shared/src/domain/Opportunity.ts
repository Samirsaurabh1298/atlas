import { z } from "zod"
import type { Company } from "./Company"
import type { Job } from "./Job"
import type { Resume } from "./Resume"
import type { Recommendation } from "./Recommendation"

export const OverallFitSchema = z.enum(["strong", "good", "moderate", "weak"])
export type OverallFit = z.infer<typeof OverallFitSchema>

export interface OpportunityAnalysis {
  company: Company
  job: Job
  resume: Resume
  recommendation: Recommendation
  overallFit: OverallFit
  strengths: string[]
  missingSkills: string[]
  preparationEffort: string
  prepTime: string
  interviewRounds: string
  nextBestAction: string[]
}

export interface OpportunityComparisonInput {
  resume: Resume
  job: Job
  company: Company
}
