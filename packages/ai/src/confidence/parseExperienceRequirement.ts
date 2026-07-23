// Extracts the leading integer from a job's free-text experience requirement (e.g. "5+ years" ->
// 5, "3-5 years" -> 3). Returns null when nothing parseable is present — callers must treat that
// as "unknown," never as zero.
export function parseExperienceRequirement(text: string): number | null {
  const match = /(\d+)/.exec(text)
  if (!match?.[1]) {
    return null
  }
  return Number(match[1])
}
