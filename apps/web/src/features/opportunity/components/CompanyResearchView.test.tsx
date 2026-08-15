import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { CompanyResearchView } from "./CompanyResearchView"

describe("CompanyResearchView", () => {
  it("shows the overview, culture, tech stack, products, interview expectations, and a disclaimer", () => {
    render(
      <CompanyResearchView
        companyResearch={{
          overview: "Known for engineering-driven products.",
          engineeringCulture: "Historically collaborative.",
          likelyTechStack: ["React"],
          productsAndFocus: "Builds software products.",
          whatToExpectInInterviews: "Technical discussion."
        }}
      />
    )
    expect(screen.getByText("Known for engineering-driven products.")).toBeInTheDocument()
    expect(screen.getByText("Historically collaborative.")).toBeInTheDocument()
    expect(screen.getByText("React")).toBeInTheDocument()
    expect(screen.getByText("Builds software products.")).toBeInTheDocument()
    expect(screen.getByText("Technical discussion.")).toBeInTheDocument()
    expect(screen.getByText(/not live news/)).toBeInTheDocument()
  })

  it("renders nothing when company research is null", () => {
    const { container } = render(<CompanyResearchView companyResearch={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
