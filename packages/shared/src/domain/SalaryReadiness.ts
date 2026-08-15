import { z } from "zod"

export const ExperienceAlignmentSchema = z.enum(["below", "aligned", "above"])
export type ExperienceAlignment = z.infer<typeof ExperienceAlignmentSchema>

export interface SalaryReadiness {
  experienceAlignment: ExperienceAlignment
  likelyLevel: string
  negotiationPrepNeeded: string[]
}
