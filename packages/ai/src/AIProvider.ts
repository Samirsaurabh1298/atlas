import type { OpportunityAnalysis, OpportunityComparisonInput } from "@atlas/shared"

export interface AIProvider {
  readonly name: string
  generateOpportunityAnalysis(input: OpportunityComparisonInput): Promise<OpportunityAnalysis>
}
