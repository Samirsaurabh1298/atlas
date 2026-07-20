import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { StrengthsAndGaps } from "./StrengthsAndGaps"

describe("StrengthsAndGaps", () => {
  it("renders each strength and gap as a list item", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={["Limited testing experience"]} />)
    expect(screen.getByText("Strong React experience")).toBeInTheDocument()
    expect(screen.getByText("Limited testing experience")).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no strengths", () => {
    render(<StrengthsAndGaps strengths={[]} gaps={["Limited testing experience"]} />)
    expect(screen.getByText("No strong matches identified for this specific role.")).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no gaps", () => {
    render(<StrengthsAndGaps strengths={["Strong React experience"]} gaps={[]} />)
    expect(screen.getByText("No significant gaps identified.")).toBeInTheDocument()
  })
})
