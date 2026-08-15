import { describe, expect, it } from "vitest"
import type { InterviewQuestion, InterviewQuestionBank } from "@atlas/shared"
import { buildMockInterviewSet } from "./buildMockInterviewSet"

function buildQuestion(overrides: Partial<InterviewQuestion> = {}): InterviewQuestion {
  return { category: "Technical", question: "Q", difficulty: "Medium", whyAsked: "x", whatTheyExpect: "x", ...overrides }
}

function buildBank(overrides: Partial<InterviewQuestionBank> = {}): InterviewQuestionBank {
  return { technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [], ...overrides }
}

describe("buildMockInterviewSet", () => {
  it("flattens every category into one list", () => {
    const bank = buildBank({
      technical: [buildQuestion({ question: "T" })],
      behavioral: [buildQuestion({ question: "B", category: "Behavioral" })]
    })

    const result = buildMockInterviewSet(bank)

    expect(result.map((q) => q.question)).toEqual(expect.arrayContaining(["T", "B"]))
    expect(result).toHaveLength(2)
  })

  it("sorts easiest first", () => {
    const bank = buildBank({
      technical: [
        buildQuestion({ question: "Hard one", difficulty: "Hard" }),
        buildQuestion({ question: "Easy one", difficulty: "Easy" }),
        buildQuestion({ question: "Medium one", difficulty: "Medium" })
      ]
    })

    const result = buildMockInterviewSet(bank)

    expect(result.map((q) => q.question)).toEqual(["Easy one", "Medium one", "Hard one"])
  })

  it("caps the result at 20 questions", () => {
    const bank = buildBank({
      technical: Array.from({ length: 25 }, (_, i) => buildQuestion({ question: `Q${i}` }))
    })

    const result = buildMockInterviewSet(bank)

    expect(result).toHaveLength(20)
  })

  it("returns an empty list when the bank is empty", () => {
    expect(buildMockInterviewSet(buildBank())).toEqual([])
  })
})
