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
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} readinessExplanation="x" />)
    expect(screen.getByRole("heading", { name: /next best action/i })).toBeInTheDocument()
    expect(screen.getByText("Before applying:")).toBeInTheDocument()
    expect(screen.getByText("Request a referral before applying.")).toBeInTheDocument()
    expect(screen.getByText("Highlight your leadership experience.")).toBeInTheDocument()
  })

  it("shows the estimated total preparation hours", () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} readinessExplanation="x" />)
    expect(screen.getByText(/Estimated preparation: 5 hours/)).toBeInTheDocument()
  })

  it("uses singular 'hour' when the estimate is exactly 1", () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={1} readinessExplanation="x" />)
    expect(screen.getByText(/Estimated preparation: 1 hour$/)).toBeInTheDocument()
  })

  it("shows the readiness explanation as the 'why it matters' line", () => {
    render(
      <NextBestAction
        actions={ACTIONS}
        totalHoursEstimate={5}
        readinessExplanation="Closing your current gaps would likely move your readiness from medium to high."
      />
    )
    expect(
      screen.getByText("Closing your current gaps would likely move your readiness from medium to high.")
    ).toBeInTheDocument()
  })

  it("scrolls to the preparation plan when the primary CTA is clicked", async () => {
    document.body.innerHTML += '<div id="prepare-section"></div>'
    const scrollIntoViewMock = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoViewMock

    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} readinessExplanation="x" />)
    await userEvent.click(screen.getByRole("button", { name: /start preparation plan/i }))

    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: "smooth", block: "start" })
  })

  it("navigates home when the secondary 'Analyze Another Opportunity' action is clicked", async () => {
    render(<NextBestAction actions={ACTIONS} totalHoursEstimate={5} readinessExplanation="x" />)
    await userEvent.click(screen.getByRole("button", { name: /analyze another opportunity/i }))
    expect(pushMock).toHaveBeenCalledWith("/")
  })
})
