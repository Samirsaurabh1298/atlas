import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import AnalysisLoading from "./loading"

function statusOf(label: string) {
  return screen.getByText(label).closest("li")?.getAttribute("data-status")
}

describe("AnalysisLoading", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("shows all four stages, with only the first marked in progress at the start", () => {
    render(<AnalysisLoading />)
    expect(statusOf("Reading your resume")).toBe("current")
    expect(statusOf("Extracting job requirements")).toBe("pending")
    expect(statusOf("Comparing your experience")).toBe("pending")
    expect(statusOf("Generating recommendation")).toBe("pending")
  })

  it("marks earlier stages done and advances the current stage over time", () => {
    render(<AnalysisLoading />)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Reading your resume")).toBe("done")
    expect(statusOf("Extracting job requirements")).toBe("current")

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Extracting job requirements")).toBe("done")
    expect(statusOf("Comparing your experience")).toBe("current")

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Comparing your experience")).toBe("done")
    expect(statusOf("Generating recommendation")).toBe("current")
  })

  it("stays on the last stage as current rather than wrapping or erroring", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(statusOf("Generating recommendation")).toBe("current")
  })
})
