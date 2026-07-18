import type { OpportunityAnalysis } from "@atlas/shared"

export const MOCK_ANALYSIS_FIXTURE: Omit<OpportunityAnalysis, "company" | "job" | "resume"> = {
  recommendation: {
    value: "apply",
    confidence: "high",
    reasoning:
      "Your backend experience with distributed systems and API design lines up closely with this role's core responsibilities, and you already have production experience in three of the four required technologies."
  },
  overallFit: "strong",
  strengths: [
    "5+ years building and scaling backend services",
    "Direct experience with the exact API framework listed in the posting",
    "Track record of leading cross-functional technical projects"
  ],
  missingSkills: ["Kubernetes in production", "GraphQL federation"],
  estimatedEffort: "About 45 minutes: tailor your resume summary and answer 3 application questions.",
  nextBestAction: "Customize your resume to highlight distributed systems work, then apply directly."
}
