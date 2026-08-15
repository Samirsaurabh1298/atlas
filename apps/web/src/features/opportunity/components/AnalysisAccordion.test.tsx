import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ListOrdered } from "lucide-react"
import { AnalysisAccordion } from "./AnalysisAccordion"

describe("AnalysisAccordion", () => {
  it("is collapsed by default, showing the title and the collapsed-state summary", () => {
    render(
      <AnalysisAccordion title="Learn This First" summary="3 concepts to review" icon={ListOrdered}>
        <p>Concept detail</p>
      </AnalysisAccordion>
    )
    const trigger = screen.getByRole("button", { name: /Learn This First/ })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.getByText("3 concepts to review")).toBeInTheDocument()
  })

  it("expands on click, hiding the collapsed-state summary and exposing the content to the accessibility tree", async () => {
    render(
      <AnalysisAccordion title="Learn This First" summary="3 concepts to review" icon={ListOrdered}>
        <p>Concept detail</p>
      </AnalysisAccordion>
    )
    const trigger = screen.getByRole("button", { name: /Learn This First/ })

    await userEvent.click(trigger)

    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.queryByText("3 concepts to review")).not.toBeInTheDocument()
    const contentId = trigger.getAttribute("aria-controls")
    expect(contentId).toBeTruthy()
    expect(document.getElementById(contentId!)).toHaveAttribute("aria-hidden", "false")
  })

  it("collapses again on a second click", async () => {
    render(
      <AnalysisAccordion title="Learn This First" summary="3 concepts to review" icon={ListOrdered}>
        <p>Concept detail</p>
      </AnalysisAccordion>
    )
    const trigger = screen.getByRole("button", { name: /Learn This First/ })

    await userEvent.click(trigger)
    await userEvent.click(trigger)

    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })

  it("respects defaultOpen", () => {
    render(
      <AnalysisAccordion title="Learn This First" summary="3 concepts to review" icon={ListOrdered} defaultOpen>
        <p>Concept detail</p>
      </AnalysisAccordion>
    )
    expect(screen.getByRole("button", { name: /Learn This First/ })).toHaveAttribute("aria-expanded", "true")
  })

  it("renders an optional badge next to the title", () => {
    render(
      <AnalysisAccordion title="Learn This First" icon={ListOrdered} badge="Critical">
        <p>Concept detail</p>
      </AnalysisAccordion>
    )
    expect(screen.getByText("Critical")).toBeInTheDocument()
  })

  it("is keyboard activatable (native button semantics)", async () => {
    render(
      <AnalysisAccordion title="Learn This First" summary="3 concepts to review" icon={ListOrdered}>
        <p>Concept detail</p>
      </AnalysisAccordion>
    )
    const trigger = screen.getByRole("button", { name: /Learn This First/ })

    trigger.focus()
    await userEvent.keyboard("{Enter}")

    expect(trigger).toHaveAttribute("aria-expanded", "true")
  })
})
