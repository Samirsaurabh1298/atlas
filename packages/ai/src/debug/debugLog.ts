// Set DEBUG_PIPELINE=true (e.g. in apps/api/.env.local) to print each stage of the resume/job/
// skill-matching pipeline to the server console — parsed resume skills, parsed job skills,
// normalized skills, the skill match matrix, and the final prompt sent to the recommendation
// model. Silent no-op otherwise; never reaches the browser.
export function debugLog(label: string, data: unknown): void {
  if (process.env.DEBUG_PIPELINE !== "true") return
  console.log(`\n[DEBUG_PIPELINE] ${label}`)
  console.log(JSON.stringify(data, null, 2))
}
