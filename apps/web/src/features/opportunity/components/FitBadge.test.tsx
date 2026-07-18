import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { FitBadge } from "./FitBadge"

describe("FitBadge", () => {
  it.each([
    ["strong", "Strong Match"],
    ["good", "Good Match"],
    ["moderate", "Moderate Match"],
    ["weak", "Weak Match"]
  ] as const)("renders %s as %s", (fit, label) => {
    render(<FitBadge fit={fit} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
