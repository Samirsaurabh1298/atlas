import { describe, expect, it } from "vitest"
import type { InterviewQuestion } from "@atlas/shared"
import { groupInterviewQuestionsByCategory } from "./groupInterviewQuestionsByCategory"

function buildQuestion(overrides: Partial<InterviewQuestion> = {}): InterviewQuestion {
  return {
    category: "Technical",
    question: "Explain event loop.",
    difficulty: "Medium",
    whyAsked: "x",
    whatTheyExpect: "x",
    ...overrides
  }
}

describe("groupInterviewQuestionsByCategory", () => {
  it("groups each question under its category bucket", () => {
    const questions = [
      buildQuestion({ category: "Technical" }),
      buildQuestion({ category: "Behavioral" }),
      buildQuestion({ category: "System Design" }),
      buildQuestion({ category: "Coding" }),
      buildQuestion({ category: "Company-specific" })
    ]

    const bank = groupInterviewQuestionsByCategory(questions)

    expect(bank.technical).toHaveLength(1)
    expect(bank.behavioral).toHaveLength(1)
    expect(bank.systemDesign).toHaveLength(1)
    expect(bank.coding).toHaveLength(1)
    expect(bank.companySpecific).toHaveLength(1)
  })

  it("returns empty arrays for every category when given no questions", () => {
    const bank = groupInterviewQuestionsByCategory([])

    expect(bank).toEqual({ technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [] })
  })
})
