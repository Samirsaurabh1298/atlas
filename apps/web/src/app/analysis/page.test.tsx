import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { MOCK_ANALYSIS_DELAY_MS } from "@/features/opportunity/lib/generateMockOpportunityAnalysis"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

import AnalysisPage from "./page"

describe("AnalysisPage", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("renders the personalized analysis after the artificial delay resolves", async () => {
    const pagePromise = AnalysisPage({
      searchParams: Promise.resolve({
        jobUrl: "https://jobs.apple.com/jobs/senior-backend-engineer",
        filename: "Samir_Saurabh_Resume.pdf"
      })
    })

    await vi.advanceTimersByTimeAsync(MOCK_ANALYSIS_DELAY_MS)
    const element = await pagePromise

    render(element)

    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/senior backend engineer/i)).toBeInTheDocument()
  })

  it("falls back gracefully when searchParams are missing", async () => {
    const pagePromise = AnalysisPage({ searchParams: Promise.resolve({}) })
    await vi.advanceTimersByTimeAsync(MOCK_ANALYSIS_DELAY_MS)
    const element = await pagePromise

    render(element)

    expect(screen.getByText(/this company/i)).toBeInTheDocument()
    expect(screen.getByText(/software engineer/i)).toBeInTheDocument()
  })
})
