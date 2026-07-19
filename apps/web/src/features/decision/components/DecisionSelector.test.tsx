import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { DecisionSelector } from "./DecisionSelector"

describe("DecisionSelector", () => {
  it("shows the one live decision option, checked by default", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    const option = screen.getByRole("radio", { name: /should i apply/i })
    expect(option).toBeEnabled()
    expect(option).toBeChecked()
  })

  it("notes that more decisions are coming soon, with no other options", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByText(/more career decisions coming soon/i)).toBeInTheDocument()
    // Only one radio exists — the other decision types aren't rendered yet.
    expect(screen.getAllByRole("radio")).toHaveLength(1)
  })
})
