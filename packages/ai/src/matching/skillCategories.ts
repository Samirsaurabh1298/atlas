// Keyword -> category map used only for the "weak" match tier: if a required skill isn't an exact
// match anywhere in the candidate's profile, but the candidate has ANY skill in the same broad
// category, that's a weak/adjacent signal rather than a total miss.
export type SkillCategory = "testing" | "cloud" | "database" | "frontend" | "backend" | "tools"

const CATEGORY_KEYWORDS: Record<SkillCategory, string[]> = {
  testing: ["test", "cypress", "jest", "selenium", "playwright", "mocha", "junit", "pytest", "qa"],
  cloud: ["aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "terraform", "cloud"],
  database: ["sql", "postgresql", "mysql", "mongodb", "redis", "database", "dynamodb", "cassandra"],
  frontend: ["react", "vue", "angular", "css", "html", "frontend", "svelte"],
  backend: ["node", "express", "django", "flask", "spring", "backend", "api", "graphql", "rest"],
  tools: ["git", "github", "gitlab", "bitbucket", "svn", "ci cd", "jenkins", "circleci", "travis"]
}

export function categorize(normalizedSkill: string): SkillCategory | null {
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [SkillCategory, string[]][]) {
    if (keywords.some((keyword) => normalizedSkill.includes(keyword))) {
      return category
    }
  }
  return null
}
