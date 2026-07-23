import { describe, expect, it } from "vitest"
import { buildCorrectivePrompt } from "./buildCorrectivePrompt"

describe("buildCorrectivePrompt", () => {
  it("names each issue's field, 1-based index, and reason", () => {
    const message = buildCorrectivePrompt([
      { field: "gap", index: 0, reason: '"Salesforce" doesn\'t trace to any required or preferred skill in the job.' },
      { field: "strength", index: 2, reason: '"Kubernetes" doesn\'t trace to anything in the candidate\'s profile.' }
    ])

    expect(message.role).toBe("user")
    expect(message.content).toContain("gap #1")
    expect(message.content).toContain('"Salesforce" doesn\'t trace to any required or preferred skill in the job.')
    expect(message.content).toContain("strength #3")
    expect(message.content).toContain('"Kubernetes" doesn\'t trace to anything in the candidate\'s profile.')
  })

  it("instructs the model to keep the same shape and fix only the named items", () => {
    const message = buildCorrectivePrompt([{ field: "interviewTopic", index: 0, reason: "invented topic" }])

    expect(message.content).toMatch(/same shape/i)
    expect(message.content).toMatch(/only those specific items/i)
  })
})
