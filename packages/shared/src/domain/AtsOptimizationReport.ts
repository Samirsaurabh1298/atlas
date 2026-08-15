export interface AtsKeywordCoverage {
  matched: number
  total: number
}

export interface AtsOptimizationReport {
  missingKeywords: string[]
  highPriorityKeywords: string[]
  lowPriorityKeywords: string[]
  transferableKeywords: string[]
  coverage: AtsKeywordCoverage
}
