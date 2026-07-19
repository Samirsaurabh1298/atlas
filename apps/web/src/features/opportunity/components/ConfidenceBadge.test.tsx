import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { ConfidenceBadge } from "./ConfidenceBadge"

describe("ConfidenceBadge", () => {
  it.each([
    ["high", "High Confidence"],
    ["medium", "Medium Confidence"],
    ["low", "Low Confidence"]
  ] as const)("renders %s as %s", (confidence, label) => {
    render(<ConfidenceBadge confidence={confidence} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
