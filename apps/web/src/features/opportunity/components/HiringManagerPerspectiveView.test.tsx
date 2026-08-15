import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { HiringManagerPerspectiveView } from "./HiringManagerPerspectiveView"

describe("HiringManagerPerspectiveView", () => {
  it("shows the would-interview verdict, reasoning, strengths, concerns, and questions", () => {
    render(
      <HiringManagerPerspectiveView
        hiringManagerPerspective={{
          wouldInterview: true,
          reasoning: "Good fit for the role.",
          strengths: ["React experience."],
          concerns: [],
          questionsTheyWouldAsk: ["Tell me about your React work."]
        }}
      />
    )
    expect(screen.getByText("Would Interview")).toBeInTheDocument()
    expect(screen.getByText("Good fit for the role.")).toBeInTheDocument()
    expect(screen.getByText("React experience.")).toBeInTheDocument()
    expect(screen.getByText("Tell me about your React work.")).toBeInTheDocument()
    expect(screen.getByText("No significant concerns identified.")).toBeInTheDocument()
  })

  it("shows a negative verdict distinctly", () => {
    render(
      <HiringManagerPerspectiveView
        hiringManagerPerspective={{
          wouldInterview: false,
          reasoning: "Not enough alignment.",
          strengths: [],
          concerns: ["Missing core skill."],
          questionsTheyWouldAsk: ["Q1"]
        }}
      />
    )
    expect(screen.getByText("Would Not Interview Yet")).toBeInTheDocument()
  })

  it("renders nothing when the hiring-manager perspective is null", () => {
    const { container } = render(<HiringManagerPerspectiveView hiringManagerPerspective={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
