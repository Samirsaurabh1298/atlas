const STOP_WORDS = new Set(["the", "and", "or", "of", "in", "with", "for"])

export function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 2 && !STOP_WORDS.has(token))
  )
}

export function tokensOverlap(a: Set<string>, b: Set<string>): boolean {
  for (const token of a) {
    if (b.has(token)) return true
  }
  return false
}

export function textOverlaps(a: string, b: string): boolean {
  return tokensOverlap(tokenize(a), tokenize(b))
}
