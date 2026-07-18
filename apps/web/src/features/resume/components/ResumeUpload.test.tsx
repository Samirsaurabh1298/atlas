import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ResumeUpload } from "./ResumeUpload"

describe("ResumeUpload", () => {
  it("shows the empty prompt when no file is selected", () => {
    render(<ResumeUpload value={null} onChange={vi.fn()} />)
    expect(screen.getByText(/drag and drop your resume/i)).toBeInTheDocument()
  })

  it("shows Resume Ready with the filename once a file is selected", () => {
    const file = new File([new Uint8Array(10)], "Samir_Saurabh_Resume.pdf", { type: "application/pdf" })
    render(<ResumeUpload value={file} onChange={vi.fn()} />)
    expect(screen.getByText(/resume ready/i)).toBeInTheDocument()
    expect(screen.getByText("Samir_Saurabh_Resume.pdf")).toBeInTheDocument()
  })

  it("shows an inline error with role alert when error is set", () => {
    render(<ResumeUpload value={null} onChange={vi.fn()} error="Please upload a PDF resume." />)
    expect(screen.getByRole("alert")).toHaveTextContent("Please upload a PDF resume.")
  })

  it("calls onChange with the selected file", async () => {
    const onChange = vi.fn()
    render(<ResumeUpload value={null} onChange={onChange} />)
    const file = new File([new Uint8Array(10)], "resume.pdf", { type: "application/pdf" })
    const input = screen.getByLabelText(/resume/i, { selector: "input" })
    await userEvent.upload(input, file)
    expect(onChange).toHaveBeenCalledWith(file)
  })
})
