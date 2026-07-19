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
    expect(statusOf("Analyzing Resume")).toBe("current")
    expect(statusOf("Understanding Job Requirements")).toBe("pending")
    expect(statusOf("Researching Company")).toBe("pending")
    expect(statusOf("Preparing Recommendation")).toBe("pending")
  })

  it("marks earlier stages done and advances the current stage over time", () => {
    render(<AnalysisLoading />)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Analyzing Resume")).toBe("done")
    expect(statusOf("Understanding Job Requirements")).toBe("current")

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Understanding Job Requirements")).toBe("done")
    expect(statusOf("Researching Company")).toBe("current")

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Researching Company")).toBe("done")
    expect(statusOf("Preparing Recommendation")).toBe("current")
  })

  it("stays on the last stage as current rather than wrapping or erroring", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(statusOf("Preparing Recommendation")).toBe("current")
  })
})
