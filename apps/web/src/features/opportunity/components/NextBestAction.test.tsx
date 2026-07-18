import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { NextBestAction } from "./NextBestAction"

describe("NextBestAction", () => {
  it("renders the heading and the action text", () => {
    render(<NextBestAction action="Request a referral before applying." />)
    expect(screen.getByRole("heading", { name: /next best action/i })).toBeInTheDocument()
    expect(screen.getByText("Request a referral before applying.")).toBeInTheDocument()
  })
})
