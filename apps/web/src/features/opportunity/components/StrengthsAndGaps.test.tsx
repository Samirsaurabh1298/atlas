import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { StrengthsAndGaps } from "./StrengthsAndGaps"

const GAPS = [{ category: "Testing", detail: "No Cypress experience found.", priority: "important" as const }]

describe("StrengthsAndGaps", () => {
  it("renders each strength as a list item", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={GAPS} />)
    expect(screen.getByText("Strong React experience")).toBeInTheDocument()
  })

  it("renders each gap as a category label plus a 'Reason:'-labeled detail line", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={GAPS} />)
    expect(screen.getByText("Testing")).toBeInTheDocument()
    expect(screen.getByText("Reason:")).toBeInTheDocument()
    expect(
      screen.getByText((_, element) => element?.textContent === "Reason: No Cypress experience found.")
    ).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no strengths", () => {
    render(<StrengthsAndGaps strengths={[]} gaps={GAPS} />)
    expect(screen.getByText("No strong matches identified for this specific role.")).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no gaps", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={[]} />)
    expect(screen.getByText("No significant gaps identified.")).toBeInTheDocument()
  })

  it("shows a priority tag for each gap", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={GAPS} />)
    expect(screen.getByText("Important")).toBeInTheDocument()
  })

  it("sorts gaps with Critical first, then Important, then Nice to Have", () => {
    const mixedGaps = [
      { category: "AWS Lambda", detail: "No serverless experience found.", priority: "nice-to-have" as const },
      { category: "MongoDB", detail: "No MongoDB experience found.", priority: "critical" as const },
      { category: "GraphQL", detail: "Only adjacent API experience found.", priority: "important" as const }
    ]

    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={mixedGaps} />)

    const categories = screen.getAllByRole("listitem").map((item) => item.textContent)
    const order = categories.findIndex((text) => text?.includes("MongoDB"))
    const importantIndex = categories.findIndex((text) => text?.includes("GraphQL"))
    const niceToHaveIndex = categories.findIndex((text) => text?.includes("AWS Lambda"))

    expect(order).toBeLessThan(importantIndex)
    expect(importantIndex).toBeLessThan(niceToHaveIndex)
  })
})
