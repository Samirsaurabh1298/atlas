import type { OpportunityAnalysis, OpportunityAnalysisInput } from "@atlas/shared"

export interface AIProvider {
  readonly name: string
  generateOpportunityAnalysis(input: OpportunityAnalysisInput): Promise<OpportunityAnalysis>
}
