import { describe, expect, it } from "vitest"
import { selectSkillsNeedingResources } from "./selectSkillsNeedingResources"

describe("selectSkillsNeedingResources", () => {
  it("excludes strong and partial tiers", () => {
    const result = selectSkillsNeedingResources([
      { skill: "React", tier: "strong" },
      { skill: "Next.js", tier: "partial" }
    ])

    expect(result).toEqual([])
  })

  it("includes missing and weak tiers, missing first", () => {
    const result = selectSkillsNeedingResources([
      { skill: "GraphQL", tier: "weak" },
      { skill: "MongoDB", tier: "missing" }
    ])

    expect(result).toEqual(["MongoDB", "GraphQL"])
  })

  it("caps the result at 3 skills", () => {
    const result = selectSkillsNeedingResources([
      { skill: "A", tier: "missing" },
      { skill: "B", tier: "missing" },
      { skill: "C", tier: "weak" },
      { skill: "D", tier: "weak" }
    ])

    expect(result).toHaveLength(3)
  })

  it("returns an empty list when nothing needs resources", () => {
    expect(selectSkillsNeedingResources([])).toEqual([])
  })
})
