export type MatchTier = "strong" | "partial" | "weak" | "missing"

export interface SkillComparison {
  skill: string
  tier: MatchTier
}
