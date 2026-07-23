import type { CandidateProfile } from "@atlas/shared"
import { normalizeSkill } from "./normalizeSkill"
import { resolveAlias } from "./skillAliases"
import { categorize, type SkillCategory } from "./skillCategories"

export function normalizeAndAlias(skill: string): string {
  return resolveAlias(normalizeSkill(skill))
}

export interface AnnotatedSkill {
  raw: string
  field: string
}

export interface SkillPools {
  primary: Map<string, AnnotatedSkill[]>
  secondary: Map<string, AnnotatedSkill[]>
  byCategory: Map<SkillCategory, AnnotatedSkill[]>
}

const PRIMARY_FIELDS = ["primaryTechnologies", "frameworks", "backendSkills", "frontendSkills"] as const
const SECONDARY_FIELDS = ["secondaryTechnologies", "cloud", "testing", "databases"] as const

function addToMap(map: Map<string, AnnotatedSkill[]>, skills: string[], field: string): void {
  for (const raw of skills) {
    const key = normalizeAndAlias(raw)
    const entry: AnnotatedSkill = { raw, field }
    const existing = map.get(key)
    if (existing) {
      existing.push(entry)
    } else {
      map.set(key, [entry])
    }
  }
}

// Which fields are documented as "primary/hands-on" vs "secondary/adjacent" is a tunable
// heuristic, not a hard rule — retune if real resume/job data suggests a different weighting.
export function buildSkillPools(candidateProfile: CandidateProfile): SkillPools {
  const primary = new Map<string, AnnotatedSkill[]>()
  for (const field of PRIMARY_FIELDS) {
    addToMap(primary, candidateProfile[field], field)
  }

  const secondary = new Map<string, AnnotatedSkill[]>()
  for (const field of SECONDARY_FIELDS) {
    addToMap(secondary, candidateProfile[field], field)
  }

  // Category-adjacent ("weak") fallback: categorize every one of the candidate's own skills,
  // across every technology field (not just the field that "obviously" matches a category) — a
  // tool like Git or Docker can legitimately land in primaryTechnologies/secondaryTechnologies
  // rather than a category-specific field, and should still count toward that category's coverage.
  const byCategory = new Map<SkillCategory, AnnotatedSkill[]>()
  for (const field of [...PRIMARY_FIELDS, ...SECONDARY_FIELDS]) {
    for (const raw of candidateProfile[field]) {
      const category = categorize(normalizeAndAlias(raw))
      if (!category) continue
      const entry: AnnotatedSkill = { raw, field }
      const existing = byCategory.get(category)
      if (existing) {
        existing.push(entry)
      } else {
        byCategory.set(category, [entry])
      }
    }
  }

  return { primary, secondary, byCategory }
}
