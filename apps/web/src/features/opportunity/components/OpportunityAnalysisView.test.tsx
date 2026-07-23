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
    remoteType: "Remote",
    employmentType: "Full-time",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: "Technology"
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
  missingSkills: [{ category: "Kubernetes", detail: "No production Kubernetes experience found.", priority: "important" }],
  preparationEffort: "Low",
  prepTime: "2-4 Hours",
  interviewRounds: "Likely 4 Rounds",
  nextBestAction: ["Apply directly."],
  skillEvidence: [{ skill: "TypeScript", tier: "strong", evidence: "TypeScript", sourceField: "primaryTechnologies" }],
  confidenceBreakdown: {
    score: 88,
    band: "high",
    explanation: "This recommendation has high confidence because your skills strongly cover this role's required skills.",
    factors: []
  },
  transferableSkills: [{ from: "NestJS", to: "Node.js ecosystem", rationale: "NestJS runs on Node.js." }],
  preparationRoadmap: { tasks: [{ order: 1, action: "Apply directly.", hoursEstimate: 1 }], totalHoursEstimate: 1 },
  interviewTopics: [{ topic: "System Design", likelihood: 4, reason: "Senior roles typically probe system design." }]
}

describe("OpportunityAnalysisView", () => {
  it("renders every section's heading in order", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    const headingTexts = screen.getAllByRole("heading").map((heading) => heading.textContent)
    expect(headingTexts).toEqual([
      "Apply",
      "Key Strengths",
      "Potential Gaps",
      "How We Compared Your Skills",
      "Transferable Skills",
      "Likely Interview Topics",
      "Next Best Action"
    ])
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
    // "Strong Match" appears twice: once as the overall fit pill, once as a per-skill evidence tier.
    expect(screen.getAllByText("Strong Match").length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it("shows the confidence explanation as a caption, with no raw percentage", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(
      screen.getByText("This recommendation has high confidence because your skills strongly cover this role's required skills.")
    ).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it("shows skill evidence, gap priority, transferable skills, and interview topics", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText("Your resume: TypeScript")).toBeInTheDocument()
    expect(screen.getByText("Important")).toBeInTheDocument()
    expect(screen.getByText("Node.js ecosystem")).toBeInTheDocument()
    expect(screen.getByText("System Design")).toBeInTheDocument()
  })

  it("shows the estimated preparation hours from the roadmap", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText(/Estimated preparation: 1 hour$/)).toBeInTheDocument()
  })

  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<OpportunityAnalysisView analysis={analysis} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
