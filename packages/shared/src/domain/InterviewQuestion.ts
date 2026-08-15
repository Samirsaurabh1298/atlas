import { z } from "zod"

export const InterviewQuestionCategorySchema = z.enum([
  "Technical",
  "Behavioral",
  "System Design",
  "Coding",
  "Company-specific"
])
export type InterviewQuestionCategory = z.infer<typeof InterviewQuestionCategorySchema>

export const InterviewQuestionDifficultySchema = z.enum(["Easy", "Medium", "Hard"])
export type InterviewQuestionDifficulty = z.infer<typeof InterviewQuestionDifficultySchema>

export interface InterviewQuestion {
  category: InterviewQuestionCategory
  question: string
  difficulty: InterviewQuestionDifficulty
  whyAsked: string
  whatTheyExpect: string
}

export interface InterviewQuestionBank {
  technical: InterviewQuestion[]
  behavioral: InterviewQuestion[]
  systemDesign: InterviewQuestion[]
  coding: InterviewQuestion[]
  companySpecific: InterviewQuestion[]
}
