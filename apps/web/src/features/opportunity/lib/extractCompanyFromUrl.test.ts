import { describe, expect, it } from "vitest"
import { extractCompanyFromUrl } from "./extractCompanyFromUrl"

describe("extractCompanyFromUrl", () => {
  it("extracts the company from a bare domain", () => {
    expect(extractCompanyFromUrl("https://oracle.com/careers/123")).toBe("Oracle")
  })

  it("strips a jobs. subdomain", () => {
    expect(extractCompanyFromUrl("https://jobs.apple.com/jobs/senior-engineer")).toBe("Apple")
  })

  it("strips multiple noise subdomains", () => {
    expect(extractCompanyFromUrl("https://search.jobs.barclays.com/jobs/123")).toBe("Barclays")
  })

  it("falls back to 'this company' for an unparseable URL", () => {
    expect(extractCompanyFromUrl("not a url")).toBe("this company")
  })
})
