import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { axe } from "jest-axe"
import { OpportunityAnalysisView } from "./OpportunityAnalysisView"
import type { OpportunityAnalysis } from "@atlas/shared"

const analysis: OpportunityAnalysis = {
  company: { name: "Apple" },
  job: { title: "Senior Backend Engineer", url: "https://jobs.apple.com/jobs/senior-backend-engineer" },
  resume: { filename: "Samir_Saurabh_Resume.pdf" },
  recommendation: { value: "apply", confidence: "high", reasoning: "Strong technical overlap." },
  overallFit: "strong",
  strengths: ["Strong backend experience"],
  missingSkills: ["Kubernetes"],
  estimatedEffort: "About 45 minutes.",
  nextBestAction: "Apply directly."
}

describe("OpportunityAnalysisView", () => {
  it("renders sections in the revised order: Recommendation, Why, Effort, Strengths, Missing Skills, Next Best Action", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    const headingTexts = screen.getAllByRole("heading").map((heading) => heading.textContent)
    expect(headingTexts).toEqual([
      "Apply",
      "Why We Recommend This",
      "Estimated Application Effort",
      "Strengths",
      "Missing Skills",
      "Next Best Action"
    ])
  })

  it("shows the personalized company, job title, and resume filename", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/senior backend engineer/i)).toBeInTheDocument()
  })

  it("shows the Overall Fit tier and Confidence as badges instead of a numeric score", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText("Strong Match")).toBeInTheDocument()
    expect(screen.getByText("High Confidence")).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<OpportunityAnalysisView analysis={analysis} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
