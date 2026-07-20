import { z } from "zod"
import type { CandidateProfile } from "./CandidateProfile"
import type { Company } from "./Company"
import type { Job } from "./Job"
import type { Resume } from "./Resume"
import type { Recommendation } from "./Recommendation"

export const OverallFitSchema = z.enum(["strong", "good", "moderate", "weak"])
export type OverallFit = z.infer<typeof OverallFitSchema>

export interface Gap {
  category: string
  detail: string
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
}

export interface OpportunityComparisonInput {
  resume: Resume
  candidateProfile: CandidateProfile
  job: Job
  company: Company
}
