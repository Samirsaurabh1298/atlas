import { z } from "zod"

export const MatchTierSchema = z.enum(["strong", "partial", "weak", "missing"])
export type MatchTier = z.infer<typeof MatchTierSchema>

export interface SkillEvidence {
  skill: string
  tier: MatchTier
  evidence: string | null
  sourceField: string | null
}
