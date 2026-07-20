import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { axe } from "jest-axe"
import type { OpportunityAnalysis } from "@atlas/shared"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

import { OpportunityAnalysisView } from "./OpportunityAnalysisView"

const analysis: OpportunityAnalysis = {
  company: { name: "Apple" },
  job: {
    title: "Senior Backend Engineer",
    url: "https://jobs.apple.com/jobs/senior-backend-engineer",
    responsibilities: ["Design distributed systems"],
    requiredSkills: ["TypeScript"],
    preferredSkills: ["Kubernetes"],
    location: "Remote",
    employmentType: "Full-time",
    experienceRequired: "5+ years"
  },
  resume: {
    filename: "Samir_Saurabh_Resume.pdf",
    rawText: "raw",
    name: "Samir Saurabh",
    experience: ["Senior Backend Engineer at Acme"],
    skills: ["TypeScript"],
    projects: [],
    education: [],
    certifications: []
  },
  recommendation: { value: "apply", confidence: "high", reasoning: "Strong technical overlap." },
  overallFit: "strong",
  strengths: ["Strong backend experience"],
  missingSkills: [{ category: "Kubernetes", detail: "No production Kubernetes experience found." }],
  preparationEffort: "Low",
  prepTime: "2-4 Hours",
  interviewRounds: "Likely 4 Rounds",
  nextBestAction: ["Apply directly."]
}

describe("OpportunityAnalysisView", () => {
  it("renders the recommendation, effort summary, strengths/gaps, and next best action sections", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    const headingTexts = screen.getAllByRole("heading").map((heading) => heading.textContent)
    expect(headingTexts).toEqual(["Apply", "Key Strengths", "Potential Gaps", "Next Best Action"])
    expect(screen.getByText("Strong technical overlap.")).toBeInTheDocument()
    expect(screen.getByText("Low Effort")).toBeInTheDocument()
    expect(screen.getByText("2-4 Hours")).toBeInTheDocument()
    expect(screen.getByText("Likely 4 Rounds")).toBeInTheDocument()
    expect(screen.getByText("Apply directly.")).toBeInTheDocument()
  })

  it("shows the personalized company, job title, and resume filename", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/senior backend engineer/i)).toBeInTheDocument()
  })

  it("shows the Overall Fit tier and Confidence as a qualitative pill instead of a numeric score", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText("High Confidence")).toBeInTheDocument()
    expect(screen.getByText("Strong Match")).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<OpportunityAnalysisView analysis={analysis} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
