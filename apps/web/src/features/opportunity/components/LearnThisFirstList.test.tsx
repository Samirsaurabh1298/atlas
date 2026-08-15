import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Gap, LearningResource } from "@atlas/shared"
import { LearnThisFirstList } from "./LearnThisFirstList"

function buildGap(overrides: Partial<Gap> = {}): Gap {
  return { category: "Kubernetes", detail: "No Kubernetes experience found.", priority: "critical", ...overrides }
}

function buildResource(overrides: Partial<LearningResource> = {}): LearningResource {
  return {
    type: "documentation",
    title: "The official Kubernetes documentation",
    estimatedTime: "2-3 hours",
    difficulty: "Intermediate",
    whyItMatters: "x",
    ...overrides
  }
}

describe("LearnThisFirstList", () => {
  it("renders nothing when there are no gaps to learn", () => {
    const { container } = render(<LearnThisFirstList gapLearningOrder={[]} learningResources={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it("numbers each concept and shows a priority badge, except for nice-to-have", () => {
    render(
      <LearnThisFirstList
        gapLearningOrder={[buildGap({ category: "Kubernetes", priority: "critical" }), buildGap({ category: "AWS", priority: "nice-to-have" })]}
        learningResources={[]}
      />
    )
    expect(screen.getByText("1")).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("Critical")).toBeInTheDocument()
    expect(screen.queryByText("Nice to Have")).not.toBeInTheDocument()
  })

  it("shows the gap detail as a collapsed preview, expands the first concept by default", () => {
    render(
      <LearnThisFirstList
        gapLearningOrder={[buildGap({ category: "Kubernetes", detail: "No Kubernetes experience found." })]}
        learningResources={[]}
      />
    )
    const trigger = screen.getByRole("button", { name: "Kubernetes" })
    expect(trigger).toHaveAttribute("aria-expanded", "true")
  })

  it("shows Why this matters, Estimated time, and up to 3 resources when a concept is expanded", () => {
    render(
      <LearnThisFirstList
        gapLearningOrder={[buildGap({ category: "Kubernetes", detail: "No Kubernetes experience found." })]}
        learningResources={[
          {
            skill: "Kubernetes",
            resources: [
              buildResource({ type: "documentation", title: "Kubernetes Docs", estimatedTime: "2-3 hours" }),
              buildResource({ type: "video", title: "Kubernetes Video" }),
              buildResource({ type: "article", title: "Kubernetes Article" }),
              buildResource({ type: "practice_project", title: "Kubernetes Project" })
            ]
          }
        ]}
      />
    )
    expect(screen.getByText("Why this matters")).toBeInTheDocument()
    expect(screen.getByText("No Kubernetes experience found.")).toBeInTheDocument()
    expect(screen.getByText("Estimated time")).toBeInTheDocument()
    expect(screen.getByText("2-3 hours")).toBeInTheDocument()
    expect(screen.getByText("Kubernetes Docs")).toBeInTheDocument()
    expect(screen.getByText("Kubernetes Video")).toBeInTheDocument()
    expect(screen.getByText("Kubernetes Article")).toBeInTheDocument()
    expect(screen.queryByText("Kubernetes Project")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "View 1 more resources" })).toBeInTheDocument()
  })

  it("reveals the remaining resources after clicking 'View more resources'", async () => {
    render(
      <LearnThisFirstList
        gapLearningOrder={[buildGap({ category: "Kubernetes" })]}
        learningResources={[
          {
            skill: "Kubernetes",
            resources: [
              buildResource({ type: "documentation", title: "Kubernetes Docs" }),
              buildResource({ type: "video", title: "Kubernetes Video" }),
              buildResource({ type: "article", title: "Kubernetes Article" }),
              buildResource({ type: "practice_project", title: "Kubernetes Project" })
            ]
          }
        ]}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "View 1 more resources" }))
    expect(screen.getByText("Kubernetes Project")).toBeInTheDocument()
  })

  it("omits estimated time and resources for a gap that has no matching learning resources", () => {
    render(<LearnThisFirstList gapLearningOrder={[buildGap({ category: "Kubernetes" })]} learningResources={[]} />)
    expect(screen.getByText("Why this matters")).toBeInTheDocument()
    expect(screen.queryByText("Estimated time")).not.toBeInTheDocument()
    expect(screen.queryByText("Recommended resources")).not.toBeInTheDocument()
  })

  it("only expands one concept at a time", async () => {
    render(
      <LearnThisFirstList
        gapLearningOrder={[buildGap({ category: "Kubernetes" }), buildGap({ category: "GraphQL", priority: "important" })]}
        learningResources={[]}
      />
    )
    const kubernetesTrigger = screen.getByRole("button", { name: "Kubernetes" })
    const graphqlTrigger = screen.getByRole("button", { name: "GraphQL" })
    expect(kubernetesTrigger).toHaveAttribute("aria-expanded", "true")
    expect(graphqlTrigger).toHaveAttribute("aria-expanded", "false")

    await userEvent.click(graphqlTrigger)

    expect(graphqlTrigger).toHaveAttribute("aria-expanded", "true")
    expect(kubernetesTrigger).toHaveAttribute("aria-expanded", "false")
  })

  it("collapses the open concept entirely when its own trigger is clicked again", async () => {
    render(<LearnThisFirstList gapLearningOrder={[buildGap({ category: "Kubernetes" })]} learningResources={[]} />)
    const trigger = screen.getByRole("button", { name: "Kubernetes" })
    expect(trigger).toHaveAttribute("aria-expanded", "true")

    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })

  it("matches resources to the gap by exact skill/category name", () => {
    render(
      <LearnThisFirstList
        gapLearningOrder={[buildGap({ category: "Kubernetes" })]}
        learningResources={[{ skill: "GraphQL", resources: [buildResource({ title: "Unrelated resource" })] }]}
      />
    )
    expect(screen.queryByText("Unrelated resource")).not.toBeInTheDocument()
    expect(screen.queryByText("Recommended resources")).not.toBeInTheDocument()
  })
})
