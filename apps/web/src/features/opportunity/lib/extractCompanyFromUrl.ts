const SUBDOMAIN_NOISE = new Set(["jobs", "careers", "search", "www"])

export function extractCompanyFromUrl(jobUrl: string): string {
  try {
    const { hostname } = new URL(jobUrl)
    const labels = hostname.split(".").filter((label) => !SUBDOMAIN_NOISE.has(label))
    const companyLabel = labels.length > 1 ? labels[labels.length - 2] : labels[0]

    if (!companyLabel) return "this company"
    return companyLabel.charAt(0).toUpperCase() + companyLabel.slice(1)
  } catch {
    return "this company"
  }
}
