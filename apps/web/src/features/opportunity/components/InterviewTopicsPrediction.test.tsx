import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { InterviewTopicsPrediction } from "./InterviewTopicsPrediction"

describe("InterviewTopicsPrediction", () => {
  it("shows each topic, a 'Because ...' framed reason, and a star rating labeled with the likelihood", () => {
    render(
      <InterviewTopicsPrediction
        interviewTopics={[
          { topic: "React Architecture", likelihood: 5, reason: "The role centers on React." },
          { topic: "System Design", likelihood: 3, reason: "Senior roles typically probe system design." }
        ]}
      />
    )
    expect(screen.getByText("React Architecture")).toBeInTheDocument()
    expect(screen.getByText("Because the role centers on React.")).toBeInTheDocument()
    expect(screen.getByLabelText("5 out of 5 likelihood")).toBeInTheDocument()
    expect(screen.getByText("System Design")).toBeInTheDocument()
    expect(screen.getByLabelText("3 out of 5 likelihood")).toBeInTheDocument()
  })

  it("renders nothing when there are no predicted topics", () => {
    const { container } = render(<InterviewTopicsPrediction interviewTopics={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
