import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

const pushMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock })
}))

import { NextBestAction } from "./NextBestAction"

describe("NextBestAction", () => {
  it("renders the heading and the action text", () => {
    render(<NextBestAction action="Request a referral before applying." />)
    expect(screen.getByRole("heading", { name: /next best action/i })).toBeInTheDocument()
    expect(screen.getByText("Request a referral before applying.")).toBeInTheDocument()
  })

  it("navigates home when Analyze Another Job is clicked", async () => {
    render(<NextBestAction action="Request a referral before applying." />)
    await userEvent.click(screen.getByRole("button", { name: /analyze another job/i }))
    expect(pushMock).toHaveBeenCalledWith("/")
  })
})
