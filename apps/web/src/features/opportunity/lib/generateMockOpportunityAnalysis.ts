import type { OpportunityAnalysis, OpportunityAnalysisInput } from "@atlas/shared"
import { extractCompanyFromUrl } from "./extractCompanyFromUrl"
import { extractJobTitleFromUrl } from "./extractJobTitleFromUrl"
import { MOCK_ANALYSIS_FIXTURE } from "./mockAnalysisFixture"

export const MOCK_ANALYSIS_DELAY_MS = 2800

export function generateMockOpportunityAnalysis(input: OpportunityAnalysisInput): OpportunityAnalysis {
  return {
    company: { name: extractCompanyFromUrl(input.jobUrl) },
    job: { title: extractJobTitleFromUrl(input.jobUrl), url: input.jobUrl },
    resume: { filename: input.resumeFilename },
    ...MOCK_ANALYSIS_FIXTURE
  }
}
