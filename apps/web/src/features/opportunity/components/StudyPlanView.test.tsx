import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { StudyPlanView } from "./StudyPlanView"

describe("StudyPlanView", () => {
  it("shows each day's focus and hours", () => {
    render(
      <StudyPlanView
        studyPlan={{
          days: [
            { day: 1, focus: "Review GraphQL", hoursEstimate: 2, isMockInterview: false },
            { day: 2, focus: "Mock interview practice", hoursEstimate: 1, isMockInterview: true }
          ]
        }}
      />
    )
    expect(screen.getByText("Review GraphQL")).toBeInTheDocument()
    expect(screen.getByText("2 hours")).toBeInTheDocument()
    expect(screen.getByText("Mock interview practice")).toBeInTheDocument()
    expect(screen.getByText("1 hour")).toBeInTheDocument()
  })
})
