import type { AnalysisErrorCode } from "./AnalysisError"
import type { OpportunityAnalysis } from "./Opportunity"

export const ANALYSIS_STAGE_KEYS = [
  "reading_resume",
  "extracting_job",
  "comparing_skills",
  "preparing_recommendation"
] as const

export type AnalysisStageKey = (typeof ANALYSIS_STAGE_KEYS)[number]

export type AnalysisStageStatus = "current" | "done"

export type AnalysisStreamEvent =
  | { type: "stage"; stage: AnalysisStageKey; status: AnalysisStageStatus }
  | { type: "result"; data: OpportunityAnalysis }
  | { type: "error"; code: AnalysisErrorCode; message: string }
