import { z } from "zod"

export const ResumeSuggestionTypeSchema = z.enum([
  "highlight_experience",
  "reorder_project",
  "emphasize_skill",
  "add_keyword",
  "surface_achievement"
])
export type ResumeSuggestionType = z.infer<typeof ResumeSuggestionTypeSchema>

export interface ResumeOptimizationSuggestion {
  type: ResumeSuggestionType
  suggestion: string
  rationale: string
}
