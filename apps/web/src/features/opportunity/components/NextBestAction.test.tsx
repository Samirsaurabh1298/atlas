import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

const pushMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock })
}))

import { NextBestAction } from "./NextBestAction"

const ACTIONS = ["Request a referral before applying.", "Highlight your leadership experience."]

describe("NextBestAction", () => {
  it("renders the heading, the 'Before applying' lead-in, and each action item", () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} />)
    expect(screen.getByRole("heading", { name: /next best action/i })).toBeInTheDocument()
    expect(screen.getByText("Before applying:")).toBeInTheDocument()
    expect(screen.getByText("Request a referral before applying.")).toBeInTheDocument()
    expect(screen.getByText("Highlight your leadership experience.")).toBeInTheDocument()
  })

  it("shows the estimated total preparation hours", () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} />)
    expect(screen.getByText(/Estimated preparation: 5 hours/)).toBeInTheDocument()
  })

  it("uses singular 'hour' when the estimate is exactly 1", () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={1} />)
    expect(screen.getByText(/Estimated preparation: 1 hour$/)).toBeInTheDocument()
  })

  it("navigates home when Analyze Another Opportunity is clicked", async () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} />)
    await userEvent.click(screen.getByRole("button", { name: /analyze another opportunity/i }))
    expect(pushMock).toHaveBeenCalledWith("/")
  })
})
