import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { AtsOptimizationView } from "./AtsOptimizationView"

describe("AtsOptimizationView", () => {
  it("shows a literal matched/total coverage count, never a percentage", () => {
    render(
      <AtsOptimizationView
        atsOptimization={{
          missingKeywords: ["MongoDB"],
          highPriorityKeywords: ["MongoDB"],
          lowPriorityKeywords: ["Terraform"],
          transferableKeywords: ["Node.js ecosystem"],
          coverage: { matched: 9, total: 14 }
        }}
      />
    )
    expect(screen.getByText("9 of 14 required keywords found in your resume.")).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
    expect(screen.getAllByText("MongoDB").length).toBeGreaterThan(0)
    expect(screen.getByText("Terraform")).toBeInTheDocument()
    expect(screen.getByText("Node.js ecosystem")).toBeInTheDocument()
  })

  it("shows fallback text for empty keyword lists", () => {
    render(
      <AtsOptimizationView
        atsOptimization={{
          missingKeywords: [],
          highPriorityKeywords: [],
          lowPriorityKeywords: [],
          transferableKeywords: [],
          coverage: { matched: 3, total: 3 }
        }}
      />
    )
    expect(screen.getByText("No required keywords are missing.")).toBeInTheDocument()
  })
})
