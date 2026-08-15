import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { RecruiterPerspectiveView } from "./RecruiterPerspectiveView"

describe("RecruiterPerspectiveView", () => {
  it("shows strengths, concerns, and confidence builders", () => {
    render(
      <RecruiterPerspectiveView
        recruiterPerspective={{
          strengths: ["Strong React experience."],
          concerns: ["Limited years of experience."],
          confidenceBuilders: ["Prepare specific examples."]
        }}
      />
    )
    expect(screen.getByText("Strong React experience.")).toBeInTheDocument()
    expect(screen.getByText("Limited years of experience.")).toBeInTheDocument()
    expect(screen.getByText("Prepare specific examples.")).toBeInTheDocument()
  })

  it("shows a fallback when there are no concerns", () => {
    render(<RecruiterPerspectiveView recruiterPerspective={{ strengths: ["x"], concerns: [], confidenceBuilders: [] }} />)
    expect(screen.getByText("No significant concerns identified.")).toBeInTheDocument()
  })

  it("renders nothing when the recruiter perspective is null", () => {
    const { container } = render(<RecruiterPerspectiveView recruiterPerspective={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
