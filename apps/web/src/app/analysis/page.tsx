import { generateMockOpportunityAnalysis, MOCK_ANALYSIS_DELAY_MS } from "@/features/opportunity/lib/generateMockOpportunityAnalysis"
import { OpportunityAnalysisView } from "@/features/opportunity/components/OpportunityAnalysisView"

interface AnalysisPageProps {
  searchParams: Promise<{ jobUrl?: string; filename?: string }>
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default async function AnalysisPage({ searchParams }: AnalysisPageProps) {
  const { jobUrl, filename } = await searchParams
  await wait(MOCK_ANALYSIS_DELAY_MS)

  const analysis = generateMockOpportunityAnalysis({
    jobUrl: jobUrl ?? "",
    resumeFilename: filename ?? "your resume"
  })

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="sr-only">Opportunity Analysis</h1>
      <OpportunityAnalysisView analysis={analysis} />
    </main>
  )
}
