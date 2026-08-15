import { z } from "zod"

export const LearningResourceTypeSchema = z.enum(["documentation", "video", "article", "practice_project"])
export type LearningResourceType = z.infer<typeof LearningResourceTypeSchema>

export const ResourceDifficultySchema = z.enum(["Beginner", "Intermediate", "Advanced"])
export type ResourceDifficulty = z.infer<typeof ResourceDifficultySchema>

export interface LearningResource {
  type: LearningResourceType
  title: string
  estimatedTime: string
  difficulty: ResourceDifficulty
  whyItMatters: string
}

export interface GapLearningResources {
  skill: string
  resources: LearningResource[]
}
