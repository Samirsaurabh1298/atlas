import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { StrengthsAndGaps } from "./StrengthsAndGaps"

const GAPS = [{ category: "Testing", detail: "No Cypress experience found." }]

describe("StrengthsAndGaps", () => {
  it("renders each strength as a list item", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={GAPS} />)
    expect(screen.getByText("Strong React experience")).toBeInTheDocument()
  })

  it("renders each gap as a category label plus a detail line", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={GAPS} />)
    expect(screen.getByText("Testing")).toBeInTheDocument()
    expect(screen.getByText("No Cypress experience found.")).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no strengths", () => {
    render(<StrengthsAndGaps strengths={[]} gaps={GAPS} />)
    expect(screen.getByText("No strong matches identified for this specific role.")).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no gaps", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={[]} />)
    expect(screen.getByText("No significant gaps identified.")).toBeInTheDocument()
  })
})
