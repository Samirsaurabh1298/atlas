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

  it("shows no 'View all' toggle when there are 8 or fewer skills", () => {
    render(<SkillEvidenceList skillEvidence={buildSkills(8)} />)
    expect(screen.getByText("Skill 8")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /view all skills/i })).not.toBeInTheDocument()
  })

  it("shows only the first 8 skills plus a 'View all skills (N)' toggle when there are more than 8", () => {
    render(<SkillEvidenceList skillEvidence={buildSkills(12)} />)
    expect(screen.getByText("Skill 8")).toBeInTheDocument()
    expect(screen.queryByText("Skill 9")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /view all skills \(12\)/i })).toBeInTheDocument()
  })

  it("reveals the remaining skills after clicking 'View all skills', and can collapse again", async () => {
    render(<SkillEvidenceList skillEvidence={buildSkills(12)} />)

    await userEvent.click(screen.getByRole("button", { name: /view all skills \(12\)/i }))
    expect(screen.getByText("Skill 12")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: /show fewer skills/i }))
    expect(screen.queryByText("Skill 12")).not.toBeInTheDocument()
  })
})
