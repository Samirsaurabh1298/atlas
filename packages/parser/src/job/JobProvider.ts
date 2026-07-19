export interface JobPageContent {
  url: string
  text: string
  companyHint?: string
  titleHint?: string
  locationHint?: string
}

export interface JobProvider {
  readonly name: string
  matches(url: URL): boolean
  fetchJobPosting(url: URL): Promise<JobPageContent>
}
