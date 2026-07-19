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

  it("starts with only the first stage marked current", () => {
    render(<AnalysisLoading />)
    expect(statusOf("Reading your resume")).toBe("current")
    expect(statusOf("Extracting job requirements")).toBe("pending")
  })

  it("advances the current stage on a 1s timer", () => {
    render(<AnalysisLoading />)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(statusOf("Reading your resume")).toBe("done")
    expect(statusOf("Extracting job requirements")).toBe("current")
  })

  it("stays on the last stage as current rather than wrapping or erroring", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(statusOf("Generating recommendation")).toBe("current")
  })
})
