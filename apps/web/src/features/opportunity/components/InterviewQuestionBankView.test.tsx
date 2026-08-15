import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import type { InterviewQuestionBank } from "@atlas/shared"
import { InterviewQuestionBankView } from "./InterviewQuestionBankView"

function buildBank(overrides: Partial<InterviewQuestionBank> = {}): InterviewQuestionBank {
  return { technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [], ...overrides }
}

describe("InterviewQuestionBankView", () => {
  it("shows only categories with questions, each with its difficulty and question text", () => {
    render(
      <InterviewQuestionBankView
        interviewQuestions={buildBank({
          technical: [
            { category: "Technical", question: "Explain the event loop.", difficulty: "Medium", whyAsked: "x", whatTheyExpect: "y" }
          ]
        })}
      />
    )
    expect(screen.getByText("Technical")).toBeInTheDocument()
    expect(screen.getByText("Explain the event loop.")).toBeInTheDocument()
    expect(screen.getByText("Medium")).toBeInTheDocument()
    expect(screen.queryByText("Behavioral")).not.toBeInTheDocument()
  })

  it("renders nothing when every category is empty", () => {
    const { container } = render(<InterviewQuestionBankView interviewQuestions={buildBank()} />)
    expect(container).toBeEmptyDOMElement()
  })
})
