import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { RecommendationBanner } from "./RecommendationBanner"

describe("RecommendationBanner", () => {
  it("shows the Apply recommendation, confidence badge, company/job metadata, and fit badge", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "apply", confidence: "high", reasoning: "Strong technical overlap." }}
        company="Apple"
        jobTitle="Senior Backend Engineer"
        overallFit="strong"
      />
    )
    expect(screen.getByRole("heading", { name: /apply/i })).toBeInTheDocument()
    expect(screen.getByText("High Confidence")).toBeInTheDocument()
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/senior backend engineer/i)).toBeInTheDocument()
    expect(screen.getByText("Strong Match")).toBeInTheDocument()
    expect(screen.getByText("Strong match")).toBeInTheDocument()
    expect(screen.getByText("for your background")).toBeInTheDocument()
    expect(screen.getByText("Strong technical overlap.")).toBeInTheDocument()
  })

  it("shows the Skip recommendation", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "skip", confidence: "medium", reasoning: "Not enough overlap." }}
        company="Oracle"
        jobTitle="Software Engineer"
        overallFit="weak"
      />
    )
    expect(screen.getByRole("heading", { name: /skip/i })).toBeInTheDocument()
  })
})
