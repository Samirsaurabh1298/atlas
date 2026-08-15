import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { PreparationChecklistView } from "./PreparationChecklistView"

describe("PreparationChecklistView", () => {
  it("shows each checklist item's label and category", () => {
    render(
      <PreparationChecklistView
        preparationChecklist={[
          { label: "Review GraphQL", category: "Skill Gaps" },
          { label: "Research Acme", category: "Company Research" }
        ]}
      />
    )
    expect(screen.getByText("Review GraphQL")).toBeInTheDocument()
    expect(screen.getByText("Skill Gaps")).toBeInTheDocument()
    expect(screen.getByText("Research Acme")).toBeInTheDocument()
    expect(screen.getByText("Company Research")).toBeInTheDocument()
  })
})
