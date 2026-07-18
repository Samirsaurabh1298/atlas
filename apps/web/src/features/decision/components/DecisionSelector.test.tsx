import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DecisionSelector } from "./DecisionSelector"

describe("DecisionSelector", () => {
  it("shows the question and all four options", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByText(/what decision are you trying to make/i)).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /why was i rejected/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i follow up/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i negotiate/i })).toBeInTheDocument()
  })

  it("only 'Should I apply?' is enabled and checked by default", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeEnabled()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeChecked()
    expect(screen.getByRole("radio", { name: /why was i rejected/i })).toBeDisabled()
    expect(screen.getByRole("radio", { name: /should i follow up/i })).toBeDisabled()
    expect(screen.getByRole("radio", { name: /should i negotiate/i })).toBeDisabled()
  })

  it("shows Coming Soon on the three disabled options", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getAllByText(/coming soon/i)).toHaveLength(3)
  })

  it("clicking a disabled option does not call onChange", async () => {
    const onChange = vi.fn()
    render(<DecisionSelector onChange={onChange} />)
    await userEvent.click(screen.getByRole("radio", { name: /why was i rejected/i }))
    expect(onChange).not.toHaveBeenCalled()
  })
})
