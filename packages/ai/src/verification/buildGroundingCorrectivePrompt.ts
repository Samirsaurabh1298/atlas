export interface GroundingIssue {
  field: string
  index: number
  reason: string
}

// Generic corrective-prompt builder shared by every *new* Sprint 5 grounding pass (Call A's
// interview-question/learning-resource check, Call B's perspective/company-research check) — the
// existing recommendation call keeps its own dedicated buildCorrectivePrompt.ts unchanged.
export function buildGroundingCorrectivePrompt(issues: GroundingIssue[]): { role: "user"; content: string } {
  const lines = issues.map((issue) => `- ${issue.field} #${issue.index + 1}: ${issue.reason}`)

  return {
    role: "user",
    content: `Your previous response had ungrounded or disallowed content that must be fixed:\n${lines.join("\n")}\n\nReturn a corrected JSON object, in the exact same shape, with ONLY those specific items replaced. Do not repeat the same mistake.`
  }
}
