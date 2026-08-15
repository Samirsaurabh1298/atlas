import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { SalaryReadinessView } from "./SalaryReadinessView"

describe("SalaryReadinessView", () => {
  it("shows the alignment band, likely level, and negotiation prep items, never a figure or percentage", () => {
    render(
      <SalaryReadinessView
        salaryReadiness={{
          experienceAlignment: "below",
          likelyLevel: "Senior",
          negotiationPrepNeeded: ["Research typical compensation bands for this seniority level."]
        }}
      />
    )
    expect(screen.getByText("Below Typical Range")).toBeInTheDocument()
    expect(screen.getByText(/Senior/)).toBeInTheDocument()
    expect(screen.getByText("Research typical compensation bands for this seniority level.")).toBeInTheDocument()
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })
})
