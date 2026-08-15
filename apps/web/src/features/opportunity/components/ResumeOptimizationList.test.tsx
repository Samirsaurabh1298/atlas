import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { ResumeOptimizationList } from "./ResumeOptimizationList"

describe("ResumeOptimizationList", () => {
  it("shows each suggestion's type, text, and rationale", () => {
    render(
      <ResumeOptimizationList
        resumeOptimization={[
          { type: "emphasize_skill", suggestion: "Emphasize your React experience.", rationale: "React is required." }
        ]}
      />
    )
    expect(screen.getByText("Emphasize Skill")).toBeInTheDocument()
    expect(screen.getByText("Emphasize your React experience.")).toBeInTheDocument()
    expect(screen.getByText("React is required.")).toBeInTheDocument()
  })

  it("renders nothing when there are no suggestions", () => {
    const { container } = render(<ResumeOptimizationList resumeOptimization={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
