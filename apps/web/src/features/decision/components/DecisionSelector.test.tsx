import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { DecisionSelector } from "./DecisionSelector"

describe("DecisionSelector", () => {
  it("shows the section heading and the one live option, checked by default", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByText(/start with one decision/i)).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeEnabled()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeChecked()
  })

  it("shows a single compact line about more decisions coming soon, and no other options", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByText(/more career decisions are coming soon/i)).toBeInTheDocument()
    // Only one radio exists at all now — no disabled options to render.
    expect(screen.getAllByRole("radio")).toHaveLength(1)
  })
})
