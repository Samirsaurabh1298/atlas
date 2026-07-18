import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JobUrlInput } from "./JobUrlInput"

describe("JobUrlInput", () => {
  it("renders a labeled URL field", () => {
    render(<JobUrlInput value="" onChange={vi.fn()} />)
    expect(screen.getByLabelText(/job url/i)).toBeInTheDocument()
  })

  it("calls onChange as the user types", async () => {
    const onChange = vi.fn()
    render(<JobUrlInput value="" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText(/job url/i), "h")
    expect(onChange).toHaveBeenCalledWith("h")
  })

  it("shows an inline error with role alert when error is set", () => {
    render(<JobUrlInput value="bad" onChange={vi.fn()} error="Please enter a valid job URL." />)
    expect(screen.getByRole("alert")).toHaveTextContent("Please enter a valid job URL.")
  })
})
