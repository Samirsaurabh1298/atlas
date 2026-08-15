import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { PotentialGaps } from "./PotentialGaps"

const GAPS = [{ category: "Testing", detail: "No Cypress experience found.", priority: "important" as const }]

describe("PotentialGaps", () => {
  it("renders each gap as a category label plus its detail line, without a redundant 'Reason:' label", () => {
    render(<PotentialGaps gaps={GAPS} />)
    expect(screen.getByText("Testing")).toBeInTheDocument()
    expect(screen.getByText("No Cypress experience found.")).toBeInTheDocument()
    expect(screen.queryByText("Reason:")).not.toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no gaps", () => {
    render(<PotentialGaps gaps={[]} />)
    expect(screen.getByText("No significant gaps identified.")).toBeInTheDocument()
  })

  it("shows a priority tag for each gap", () => {
    render(<PotentialGaps gaps={GAPS} />)
    expect(screen.getByText("Important")).toBeInTheDocument()
  })

  it("sorts gaps with Critical first, then Important, then Nice to Have", () => {
    const mixedGaps = [
      { category: "AWS Lambda", detail: "No serverless experience found.", priority: "nice-to-have" as const },
      { category: "MongoDB", detail: "No MongoDB experience found.", priority: "critical" as const },
      { category: "GraphQL", detail: "Only adjacent API experience found.", priority: "important" as const }
    ]

    render(<PotentialGaps gaps={mixedGaps} />)

    const categories = screen.getAllByRole("listitem").map((item) => item.textContent)
    const order = categories.findIndex((text) => text?.includes("MongoDB"))
    const importantIndex = categories.findIndex((text) => text?.includes("GraphQL"))
    const niceToHaveIndex = categories.findIndex((text) => text?.includes("AWS Lambda"))

    expect(order).toBeLessThan(importantIndex)
    expect(importantIndex).toBeLessThan(niceToHaveIndex)
  })

  it("gives critical gaps a distinct visual accent that important/nice-to-have gaps don't get", () => {
    const gaps = [
      { category: "MongoDB", detail: "No MongoDB experience found.", priority: "critical" as const },
      { category: "GraphQL", detail: "Only adjacent API experience found.", priority: "important" as const }
    ]
    render(<PotentialGaps gaps={gaps} />)

    const [criticalItem, importantItem] = screen.getAllByRole("listitem")
    expect(criticalItem?.className).toMatch(/border-l-2/)
    expect(importantItem?.className).not.toMatch(/border-l-2/)
  })
})
