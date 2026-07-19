import type { OpportunityAnalysis, OpportunityAnalysisInput } from "@atlas/shared"
import { extractCompanyFromUrl } from "./extractCompanyFromUrl"
import { extractJobTitleFromUrl } from "./extractJobTitleFromUrl"
import { MOCK_ANALYSIS_FIXTURE } from "./mockAnalysisFixture"

// Kept in sync with loading.tsx's STAGE_INTERVAL_MS (4 stages x 1000ms) so the last loading
// message gets a moment to be read before the real content swaps in, instead of being cut off.
export const MOCK_ANALYSIS_DELAY_MS = 4000

export function generateMockOpportunityAnalysis(input: OpportunityAnalysisInput): OpportunityAnalysis {
  return {
    company: { name: extractCompanyFromUrl(input.jobUrl) },
    job: { title: extractJobTitleFromUrl(input.jobUrl), url: input.jobUrl },
    resume: { filename: input.resumeFilename },
    ...MOCK_ANALYSIS_FIXTURE
  }
}
