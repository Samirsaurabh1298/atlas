import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import AnalysisLoading from "./loading"

describe("AnalysisLoading", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("starts on the first stage message", () => {
    render(<AnalysisLoading />)
    expect(screen.getByText("Analyzing Resume…")).toBeInTheDocument()
  })

  it("cycles through all four stage messages over time", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText("Understanding Job Requirements…")).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText("Researching Company…")).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText("Preparing Recommendation…")).toBeInTheDocument()
  })

  it("stays on the last message rather than wrapping or erroring", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(screen.getByText("Preparing Recommendation…")).toBeInTheDocument()
  })
})
