const PATH_NOISE_SEGMENTS = new Set([
  "jobs",
  "job",
  "careers",
  "career",
  "job-posting",
  "postings",
  "positions",
  "apply"
])

export function extractJobTitleFromUrl(jobUrl: string): string {
  try {
    const { pathname } = new URL(jobUrl)
    const segments = pathname
      .split("/")
      .filter(Boolean)
      .filter((segment) => !PATH_NOISE_SEGMENTS.has(segment.toLowerCase()))
      .filter((segment) => !/^\d+$/.test(segment))

    const candidate = segments.at(-1)
    if (!candidate) return "Software Engineer"

    const words = candidate.split(/[-_]/).filter(Boolean)
    if (words.length === 0) return "Software Engineer"

    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")
  } catch {
    return "Software Engineer"
  }
}
