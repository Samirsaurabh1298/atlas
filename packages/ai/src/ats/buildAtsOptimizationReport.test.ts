import { describe, expect, it } from "vitest"
import { buildAtsOptimizationReport } from "./buildAtsOptimizationReport"

describe("buildAtsOptimizationReport", () => {
  it("lists required skills at missing tier as missing keywords", () => {
    const result = buildAtsOptimizationReport(
      [
        { skill: "MongoDB", tier: "missing" },
        { skill: "React", tier: "strong" }
      ],
      [],
      []
    )

    expect(result.missingKeywords).toEqual(["MongoDB"])
  })

  it("treats missing and weak required skills as high priority", () => {
    const result = buildAtsOptimizationReport(
      [
        { skill: "MongoDB", tier: "missing" },
        { skill: "GraphQL", tier: "weak" },
        { skill: "React", tier: "strong" }
      ],
      [],
      []
    )

    expect(result.highPriorityKeywords).toEqual(["MongoDB", "GraphQL"])
  })

  it("treats missing and weak preferred skills as low priority", () => {
    const result = buildAtsOptimizationReport([], [{ skill: "Terraform", tier: "missing" }, { skill: "AWS", tier: "strong" }], [])

    expect(result.lowPriorityKeywords).toEqual(["Terraform"])
  })

  it("surfaces transferable skills' target ecosystem as transferable keywords", () => {
    const result = buildAtsOptimizationReport([], [], [{ from: "NestJS", to: "Node.js ecosystem", rationale: "x" }])

    expect(result.transferableKeywords).toEqual(["Node.js ecosystem"])
  })

  it("reports a literal matched/total count, never a percentage", () => {
    const result = buildAtsOptimizationReport(
      [
        { skill: "React", tier: "strong" },
        { skill: "Next.js", tier: "partial" },
        { skill: "MongoDB", tier: "missing" }
      ],
      [],
      []
    )

    expect(result.coverage).toEqual({ matched: 2, total: 3 })
  })
})
