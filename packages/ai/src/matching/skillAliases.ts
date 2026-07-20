// A small SUPPLEMENTARY map, only for common abbreviations/variants that rule-based normalization
// (normalizeSkill.ts) can't resolve on its own. Keys must already be normalized (lowercase, no
// punctuation). This list is deliberately short — it's a supplement, not the primary defense
// against skill-name variance.
const SKILL_ALIASES: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  k8s: "kubernetes",
  gcp: "google cloud platform",
  postgres: "postgresql",
  mongo: "mongodb",
  cicd: "ci cd",
  html5: "html",
  css3: "css",
  golang: "go"
}

export function resolveAlias(normalizedSkill: string): string {
  return SKILL_ALIASES[normalizedSkill] ?? normalizedSkill
}
