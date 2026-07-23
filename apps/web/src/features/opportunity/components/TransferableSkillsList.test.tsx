import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { TransferableSkillsList } from "./TransferableSkillsList"

describe("TransferableSkillsList", () => {
  it("shows the from/to relationship and the rationale", () => {
    render(
      <TransferableSkillsList
        transferableSkills={[
          { from: "NestJS", to: "Node.js ecosystem", rationale: "NestJS runs on Node.js." }
        ]}
      />
    )
    expect(screen.getByText(/NestJS counts toward/)).toBeInTheDocument()
    expect(screen.getByText("Node.js ecosystem")).toBeInTheDocument()
    expect(screen.getByText("NestJS runs on Node.js.")).toBeInTheDocument()
  })

  it("renders nothing when there are no transferable skills", () => {
    const { container } = render(<TransferableSkillsList transferableSkills={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
