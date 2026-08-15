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
    // "Strong Match" appears twice: once in the fit badge, once as the eyebrow above the recommendation phrase.
    expect(screen.getAllByText("Strong Match").length).toBe(2)
    expect(screen.getByText("Strongly consider applying")).toBeInTheDocument()
    expect(screen.getByText("Strong technical overlap.")).toBeInTheDocument()
  })

  it("shows the Skip recommendation with a fit-appropriate phrase", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "skip", confidence: "medium", reasoning: "Not enough overlap." }}
        company="Oracle"
        jobTitle="Software Engineer"
        overallFit="weak"
      />
    )
    expect(screen.getByRole("heading", { name: /skip/i })).toBeInTheDocument()
    expect(screen.getByText("Not recommended for this role")).toBeInTheDocument()
  })

  it("derives the recommendation phrase from both the verdict and the match tier, never a fixed string", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "apply", confidence: "high", reasoning: "x" }}
        company="Acme"
        jobTitle="Engineer"
        overallFit="moderate"
      />
    )
    expect(screen.getByText("Worth applying — with preparation")).toBeInTheDocument()
  })
})
