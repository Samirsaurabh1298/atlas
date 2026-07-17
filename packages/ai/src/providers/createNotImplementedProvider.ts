import type { AIProvider } from "../AIProvider"

export function createNotImplementedProvider(name: string): AIProvider {
  return {
    name,
    async generateOpportunityAnalysis() {
      throw new Error(`${name} provider is not implemented yet.`)
    }
  }
}
