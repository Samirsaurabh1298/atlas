import type { VerificationIssue } from "./verifyRecommendation"

export function buildCorrectivePrompt(issues: VerificationIssue[]): { role: "user"; content: string } {
  const lines = issues.map((issue) => `- ${issue.field} #${issue.index + 1}: ${issue.reason}`)

  return {
    role: "user",
    content: `Your previous response had ungrounded claims that must be fixed:\n${lines.join("\n")}\n\nReturn a corrected JSON object, in the exact same shape, with ONLY those specific items replaced by claims that trace to the CANDIDATE PROFILE, JOB CONTEXT, or SKILL COMPARISON. Do not repeat the same mistake.`
  }
}
