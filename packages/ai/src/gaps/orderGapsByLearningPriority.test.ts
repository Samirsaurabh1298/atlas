import { describe, expect, it } from "vitest"
import type { Gap, InterviewTopicPrediction } from "@atlas/shared"
import { orderGapsByLearningPriority } from "./orderGapsByLearningPriority"

function buildGap(overrides: Partial<Gap> = {}): Gap {
  return { category: "GraphQL", detail: "No GraphQL experience found.", priority: "important", ...overrides }
}

describe("orderGapsByLearningPriority", () => {
  it("orders critical gaps before important gaps before nice-to-have gaps", () => {
    const gaps = [
      buildGap({ category: "Terraform", priority: "nice-to-have" }),
      buildGap({ category: "MongoDB", priority: "critical" }),
      buildGap({ category: "GraphQL", priority: "important" })
    ]

    const result = orderGapsByLearningPriority(gaps, [])

    expect(result.map((g) => g.category)).toEqual(["MongoDB", "GraphQL", "Terraform"])
  })

  it("tie-breaks same-priority gaps by interview-topic likelihood, most likely first", () => {
    const gaps = [buildGap({ category: "GraphQL", priority: "critical" }), buildGap({ category: "MongoDB", priority: "critical" })]
    const topics: InterviewTopicPrediction[] = [
      { topic: "GraphQL", likelihood: 2, reason: "x" },
      { topic: "MongoDB", likelihood: 5, reason: "x" }
    ]

    const result = orderGapsByLearningPriority(gaps, topics)

    expect(result.map((g) => g.category)).toEqual(["MongoDB", "GraphQL"])
  })

  it("treats a gap with no matching interview topic as likelihood 0", () => {
    const gaps = [buildGap({ category: "GraphQL", priority: "critical" }), buildGap({ category: "MongoDB", priority: "critical" })]
    const topics: InterviewTopicPrediction[] = [{ topic: "MongoDB", likelihood: 1, reason: "x" }]

    const result = orderGapsByLearningPriority(gaps, topics)

    expect(result.map((g) => g.category)).toEqual(["MongoDB", "GraphQL"])
  })

  it("does not mutate the input array", () => {
    const gaps = [buildGap({ category: "Terraform", priority: "nice-to-have" }), buildGap({ category: "MongoDB", priority: "critical" })]
    const original = [...gaps]

    orderGapsByLearningPriority(gaps, [])

    expect(gaps).toEqual(original)
  })
})
