import { describe, expect, it } from "vitest"
import { normalizeSkill } from "./normalizeSkill"

describe("normalizeSkill", () => {
  it("lowercases and trims", () => {
    expect(normalizeSkill("  TypeScript  ")).toBe("typescript")
  })

  it("strips punctuation", () => {
    expect(normalizeSkill("Node.js")).toBe("node")
    expect(normalizeSkill("C++")).toBe("c")
  })

  it("collapses internal whitespace", () => {
    expect(normalizeSkill("Google   Cloud")).toBe("google cloud")
  })

  it("strips a trailing 'js' suffix regardless of separator style", () => {
    expect(normalizeSkill("React.js")).toBe("react")
    expect(normalizeSkill("ReactJS")).toBe("react")
    expect(normalizeSkill("React JS")).toBe("react")
    expect(normalizeSkill("Vue.js")).toBe("vue")
    expect(normalizeSkill("Express.js")).toBe("express")
  })

  it("does not strip 'js' when the entire token is just 'js'", () => {
    expect(normalizeSkill("JS")).toBe("js")
    expect(normalizeSkill("js")).toBe("js")
  })

  it("leaves an already-canonical skill name unchanged", () => {
    expect(normalizeSkill("PostgreSQL")).toBe("postgresql")
    expect(normalizeSkill("Kubernetes")).toBe("kubernetes")
  })
})
