import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { ReadinessSummaryView } from "./ReadinessSummaryView"

describe("ReadinessSummaryView", () => {
  it("shows current and potential readiness as qualitative bands, never a number", () => {
    render(
      <ReadinessSummaryView
        readiness={{ currentReadiness: "medium", potentialReadiness: "high", explanation: "Closing your gaps would help." }}
        totalHoursEstimate={5}
        importantGapCount={3}
      />
    )
    expect(screen.getByText("Building")).toBeInTheDocument()
    expect(screen.getByText("Strong")).toBeInTheDocument()
    expect(screen.getByText("Closing your gaps would help.")).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it("shows the gap count and estimated preparation hours as concrete stats", () => {
    render(
      <ReadinessSummaryView
        readiness={{ currentReadiness: "high", potentialReadiness: "high", explanation: "x" }}
        totalHoursEstimate={1}
        importantGapCount={1}
      />
    )
    expect(screen.getByText("1 gap to close")).toBeInTheDocument()
    expect(screen.getByText(/~1 hour preparation/)).toBeInTheDocument()
  })

  it("pluralizes the gap count", () => {
    render(
      <ReadinessSummaryView
        readiness={{ currentReadiness: "high", potentialReadiness: "high", explanation: "x" }}
        totalHoursEstimate={5}
        importantGapCount={3}
      />
    )
    expect(screen.getByText("3 gaps to close")).toBeInTheDocument()
  })
})
