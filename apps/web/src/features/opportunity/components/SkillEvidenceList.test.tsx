import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { SkillEvidence } from "@atlas/shared"
import { SkillEvidenceList } from "./SkillEvidenceList"

function buildSkills(count: number): SkillEvidence[] {
  return Array.from({ length: count }, (_, i) => ({
    skill: `Skill ${i + 1}`,
    tier: "missing" as const,
    evidence: null,
    sourceField: null
  }))
}

describe("SkillEvidenceList", () => {
  it("shows the required skill, the result tier, and the resume evidence", () => {
    render(
      <SkillEvidenceList
        skillEvidence={[{ skill: "Node.js", tier: "strong", evidence: "NestJS", sourceField: "frameworks" }]}
      />
    )
    expect(screen.getByText("Node.js")).toBeInTheDocument()
    expect(screen.getByText("Strong Match")).toBeInTheDocument()
    expect(screen.getByText("Your resume: NestJS")).toBeInTheDocument()
  })

  it("shows 'Not found in your resume' for a missing skill with no evidence", () => {
    render(<SkillEvidenceList skillEvidence={[{ skill: "MongoDB", tier: "missing", evidence: null, sourceField: null }]} />)
    expect(screen.getByText("MongoDB")).toBeInTheDocument()
    expect(screen.getByText("Missing")).toBeInTheDocument()
    expect(screen.getByText("Not found in your resume.")).toBeInTheDocument()
  })

  it("shows a fallback message when there is no skill evidence", () => {
    render(<SkillEvidenceList skillEvidence={[]} />)
    expect(screen.getByText("No required skills were listed for this role.")).toBeInTheDocument()
  })

  it("shows no 'View all' toggle when there are 6 or fewer skills", () => {
    render(<SkillEvidenceList skillEvidence={buildSkills(6)} />)
    expect(screen.getByText("Skill 6")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /view all skills/i })).not.toBeInTheDocument()
  })

  it("shows only the first 6 skills plus a 'View all skills (N)' toggle when there are more than 6", () => {
    render(<SkillEvidenceList skillEvidence={buildSkills(12)} />)
    expect(screen.getByText("Skill 6")).toBeInTheDocument()
    expect(screen.queryByText("Skill 7")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /view all skills \(12\)/i })).toBeInTheDocument()
  })

  it("reveals the remaining skills after clicking 'View all skills', and can collapse again", async () => {
    render(<SkillEvidenceList skillEvidence={buildSkills(12)} />)

    await userEvent.click(screen.getByRole("button", { name: /view all skills \(12\)/i }))
    expect(screen.getByText("Skill 12")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: /show fewer skills/i }))
    expect(screen.queryByText("Skill 12")).not.toBeInTheDocument()
  })

  it("shows the strongest matches first when truncated, so the initial view leads with the best evidence", () => {
    render(
      <SkillEvidenceList
        skillEvidence={[
          { skill: "MongoDB", tier: "missing", evidence: null, sourceField: null },
          { skill: "Node.js", tier: "strong", evidence: "Node.js", sourceField: "primaryTechnologies" },
          { skill: "GraphQL", tier: "weak", evidence: "REST APIs", sourceField: "backendSkills" },
          { skill: "TypeScript", tier: "strong", evidence: "TypeScript", sourceField: "primaryTechnologies" }
        ]}
      />
    )
    const order = screen.getAllByRole("listitem").map((item) => item.textContent)
    const nodeIndex = order.findIndex((text) => text?.includes("Node.js"))
    const tsIndex = order.findIndex((text) => text?.includes("TypeScript"))
    const graphqlIndex = order.findIndex((text) => text?.includes("GraphQL"))
    const mongoIndex = order.findIndex((text) => text?.includes("MongoDB"))

    expect(Math.max(nodeIndex, tsIndex)).toBeLessThan(graphqlIndex)
    expect(graphqlIndex).toBeLessThan(mongoIndex)
  })
})
