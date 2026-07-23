import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { EffortSummary } from "./EffortSummary"

describe("EffortSummary", () => {
  it("renders each metric with a label and a descriptive sublabel", () => {
    render(<EffortSummary preparationEffort="Medium" prepTime="4-6 Hours" interviewRounds="Likely 3-4 Rounds" />)

    expect(screen.getByText("Medium Effort")).toBeInTheDocument()
    expect(screen.getByText("Preparation level")).toBeInTheDocument()
    expect(screen.getByText("4-6 Hours")).toBeInTheDocument()
    expect(screen.getByText("Estimated time")).toBeInTheDocument()
    expect(screen.getByText("Likely 3-4 Rounds")).toBeInTheDocument()
    expect(screen.getByText("Interview rounds")).toBeInTheDocument()
  })
})
