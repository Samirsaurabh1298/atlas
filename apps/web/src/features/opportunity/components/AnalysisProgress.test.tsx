import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { axe } from "jest-axe"
import { AnalysisProgress } from "./AnalysisProgress"

function statusOf(label: string) {
  return screen.getByText(label).closest("li")?.getAttribute("data-status")
}

describe("AnalysisProgress", () => {
  it("marks stages before stageIndex as done, the stage at stageIndex as current, and later stages as pending", () => {
    render(<AnalysisProgress stageIndex={2} />)

    expect(statusOf("Reading your resume")).toBe("done")
    expect(statusOf("Extracting job requirements")).toBe("done")
    expect(statusOf("Comparing your experience")).toBe("current")
    expect(statusOf("Generating recommendation")).toBe("pending")
  })

  it("marks only the first stage as current when stageIndex is 0", () => {
    render(<AnalysisProgress stageIndex={0} />)

    expect(statusOf("Reading your resume")).toBe("current")
    expect(statusOf("Extracting job requirements")).toBe("pending")
  })

  it("marks earlier stages done and the last stage current when stageIndex is the final index", () => {
    render(<AnalysisProgress stageIndex={3} />)

    expect(statusOf("Comparing your experience")).toBe("done")
    expect(statusOf("Generating recommendation")).toBe("current")
  })

  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<AnalysisProgress stageIndex={1} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
