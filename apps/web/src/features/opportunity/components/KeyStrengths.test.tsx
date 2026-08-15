import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { KeyStrengths } from "./KeyStrengths"

describe("KeyStrengths", () => {
  it("renders each strength as a list item", () => {
    render(<KeyStrengths strengths={["Strong React experience"]} />)
    expect(screen.getByText("Strong React experience")).toBeInTheDocument()
  })

  it("shows a fallback message instead of an empty list when there are no strengths", () => {
    render(<KeyStrengths strengths={[]} />)
    expect(screen.getByText("No strong matches identified for this specific role.")).toBeInTheDocument()
  })
})
