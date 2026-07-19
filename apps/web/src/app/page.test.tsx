import { describe, expect, it, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import { getPendingAnalysisRequest } from "@/features/opportunity/lib/pendingAnalysisRequest"

const pushMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock })
}))

import HomePage from "./page"

describe("HomePage", () => {
  beforeEach(() => {
    pushMock.mockClear()
  })

  it("renders the hero heading, supporting copy, and decision selector", () => {
    render(<HomePage />)
    expect(
      screen.getByRole("heading", { name: "Know whether to apply — Before you spend the time." })
    ).toBeInTheDocument()
    expect(screen.getByText(/upload your resume and a job posting/i)).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeChecked()
  })

  it("keeps Generate disabled until resume and job URL are both valid", async () => {
    render(<HomePage />)
    const button = screen.getByRole("button", { name: /get my recommendation/i })
    expect(button).toBeDisabled()

    const file = new File([new Uint8Array(10)], "resume.pdf", { type: "application/pdf" })
    await userEvent.upload(screen.getByLabelText(/resume/i, { selector: "input" }), file)
    await userEvent.type(screen.getByLabelText(/job url/i), "https://jobs.apple.com/jobs/senior-backend-engineer")

    expect(button).toBeEnabled()
  })

  it("navigates to /analysis with the job URL and filename on submit", async () => {
    render(<HomePage />)
    const file = new File([new Uint8Array(10)], "Samir_Saurabh_Resume.pdf", { type: "application/pdf" })
    await userEvent.upload(screen.getByLabelText(/resume/i, { selector: "input" }), file)
    await userEvent.type(screen.getByLabelText(/job url/i), "https://jobs.apple.com/jobs/senior-backend-engineer")
    await userEvent.click(screen.getByRole("button", { name: /get my recommendation/i }))

    expect(pushMock).toHaveBeenCalledTimes(1)
    const [url] = pushMock.mock.calls[0]
    expect(url).toContain("/analysis?")
    expect(url).toContain(encodeURIComponent("https://jobs.apple.com/jobs/senior-backend-engineer"))
    expect(url).toContain(encodeURIComponent("Samir_Saurabh_Resume.pdf"))
  })

  it("stashes the resume file and job URL for the analysis page to pick up", async () => {
    render(<HomePage />)
    const file = new File([new Uint8Array(10)], "Samir_Saurabh_Resume.pdf", { type: "application/pdf" })
    await userEvent.upload(screen.getByLabelText(/resume/i, { selector: "input" }), file)
    await userEvent.type(screen.getByLabelText(/job url/i), "https://jobs.apple.com/jobs/senior-backend-engineer")
    await userEvent.click(screen.getByRole("button", { name: /get my recommendation/i }))

    expect(getPendingAnalysisRequest()).toEqual({
      file,
      jobUrl: "https://jobs.apple.com/jobs/senior-backend-engineer"
    })
  })

  it("shows an immediate pending state on the button after submit, before navigation completes", async () => {
    render(<HomePage />)
    const file = new File([new Uint8Array(10)], "resume.pdf", { type: "application/pdf" })
    await userEvent.upload(screen.getByLabelText(/resume/i, { selector: "input" }), file)
    await userEvent.type(screen.getByLabelText(/job url/i), "https://jobs.apple.com/jobs/senior-backend-engineer")
    await userEvent.click(screen.getByRole("button", { name: /get my recommendation/i }))

    const button = screen.getByRole("button", { name: /starting analysis/i })
    expect(button).toBeInTheDocument()
    expect(button).toBeDisabled()
  })

  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<HomePage />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
