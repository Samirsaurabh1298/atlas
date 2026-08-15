import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { InterviewQuestion } from "@atlas/shared"
import { MockInterviewList } from "./MockInterviewList"

function buildQuestions(count: number): InterviewQuestion[] {
  return Array.from({ length: count }, (_, i) => ({
    category: "Technical",
    question: `Question ${i + 1}`,
    difficulty: "Medium",
    whyAsked: "x",
    whatTheyExpect: "y"
  }))
}

describe("MockInterviewList", () => {
  it("shows all questions when there are 5 or fewer", () => {
    render(<MockInterviewList mockInterview={buildQuestions(5)} />)
    expect(screen.getByText("Question 5")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /view all/i })).not.toBeInTheDocument()
  })

  it("shows only the first 5 plus a toggle when there are more than 5, and reveals the rest on click", async () => {
    render(<MockInterviewList mockInterview={buildQuestions(8)} />)
    expect(screen.getByText("Question 5")).toBeInTheDocument()
    expect(screen.queryByText("Question 6")).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: /view all 8 questions/i }))
    expect(screen.getByText("Question 8")).toBeInTheDocument()
  })

  it("renders nothing when there are no mock interview questions", () => {
    const { container } = render(<MockInterviewList mockInterview={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
