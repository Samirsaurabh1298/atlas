import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { RecommendationBanner } from "./RecommendationBanner"

describe("RecommendationBanner", () => {
  it("shows the Apply recommendation, confidence, and reasoning", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "apply", confidence: "high", reasoning: "Strong technical overlap." }}
      />
    )
    expect(screen.getByRole("heading", { name: /apply/i })).toBeInTheDocument()
    expect(screen.getByText(/high/i)).toBeInTheDocument()
    expect(screen.getByText("Strong technical overlap.")).toBeInTheDocument()
  })

  it("shows the Skip recommendation", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "skip", confidence: "medium", reasoning: "Not enough overlap." }}
      />
    )
    expect(screen.getByRole("heading", { name: /skip/i })).toBeInTheDocument()
  })
})
