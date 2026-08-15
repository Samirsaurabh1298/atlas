import { describe, expect, it } from "vitest"
import type { Gap, InterviewTopicPrediction } from "@atlas/shared"
import { buildPreparationChecklist } from "./buildPreparationChecklist"

function buildGap(overrides: Partial<Gap> = {}): Gap {
  return { category: "GraphQL", detail: "No GraphQL experience found.", priority: "important", ...overrides }
}

describe("buildPreparationChecklist", () => {
  it("includes a Review item for each critical/important gap, up to 3, excluding nice-to-have", () => {
    const gaps = [
      buildGap({ category: "MongoDB", priority: "critical" }),
      buildGap({ category: "GraphQL", priority: "important" }),
      buildGap({ category: "Terraform", priority: "nice-to-have" })
    ]

    const result = buildPreparationChecklist("Acme", gaps, [])

    expect(result).toContainEqual({ label: "Review MongoDB", category: "Skill Gaps" })
    expect(result).toContainEqual({ label: "Review GraphQL", category: "Skill Gaps" })
    expect(result).not.toContainEqual({ label: "Review Terraform", category: "Skill Gaps" })
  })

  it("caps gap items at 3 even when more critical/important gaps exist", () => {
    const gaps = ["A", "B", "C", "D"].map((category) => buildGap({ category, priority: "critical" }))

    const result = buildPreparationChecklist("Acme", gaps, [])

    expect(result.filter((item) => item.category === "Skill Gaps")).toHaveLength(3)
  })

  it("includes a Practice item for the top 2 interview topics by likelihood", () => {
    const topics: InterviewTopicPrediction[] = [
      { topic: "React Architecture", likelihood: 2, reason: "x" },
      { topic: "System Design", likelihood: 5, reason: "x" },
      { topic: "Testing", likelihood: 4, reason: "x" }
    ]

    const result = buildPreparationChecklist("Acme", [], topics)

    expect(result).toContainEqual({ label: "Practice System Design", category: "Interview Topics" })
    expect(result).toContainEqual({ label: "Practice Testing", category: "Interview Topics" })
    expect(result).not.toContainEqual({ label: "Practice React Architecture", category: "Interview Topics" })
  })

  it("always includes a STAR-story prep item and a company-research item naming the company", () => {
    const result = buildPreparationChecklist("Acme", [], [])

    expect(result).toContainEqual({ label: "Prepare 2-3 STAR stories from your recent projects", category: "Behavioral Prep" })
    expect(result).toContainEqual({ label: "Research Acme", category: "Company Research" })
  })
})
