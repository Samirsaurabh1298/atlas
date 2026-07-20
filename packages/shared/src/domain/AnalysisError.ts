import { z } from "zod"

export const AnalysisErrorCodeSchema = z.enum([
  "INVALID_PDF",
  "UNREADABLE_PDF",
  "INVALID_URL",
  "JOB_PAGE_UNAVAILABLE",
  "UNSUPPORTED_JOB_SITE",
  "AI_TIMEOUT",
  "AI_PARSE_FAILURE",
  "UNKNOWN"
])
export type AnalysisErrorCode = z.infer<typeof AnalysisErrorCodeSchema>

export class AnalysisError extends Error {
  readonly code: AnalysisErrorCode

  constructor(code: AnalysisErrorCode, message?: string) {
    super(message ?? ANALYSIS_ERROR_MESSAGES[code])
    this.code = code
    this.name = "AnalysisError"
  }
}

export const ANALYSIS_ERROR_MESSAGES: Record<AnalysisErrorCode, string> = {
  INVALID_PDF: "That file doesn't look like a PDF. Please upload your resume as a PDF.",
  UNREADABLE_PDF: "We couldn't read any text from that PDF. Scanned or image-only resumes aren't supported yet.",
  INVALID_URL: "That doesn't look like a valid job posting URL. Please check the link and try again.",
  JOB_PAGE_UNAVAILABLE: "We couldn't reach that job posting. Please check the link and try again.",
  UNSUPPORTED_JOB_SITE: "We couldn't read that job posting. Try a different job page, such as a Greenhouse listing.",
  AI_TIMEOUT: "The analysis took too long to complete. Please try again in a moment.",
  AI_PARSE_FAILURE: "We had trouble generating your recommendation. Please try again.",
  UNKNOWN: "Something went wrong. Please try again."
}
