// Aggressive, rule-based normalization so the matcher doesn't depend entirely on an enumerated
// alias list (which is always incomplete). Handles the common "<Name>.js" / "<Name>JS" /
// "<Name> JS" family (React.js/ReactJS/React JS, Node.js/NodeJS/Node JS, Vue.js/VueJS, ...) by
// stripping punctuation/case/whitespace first, then a trailing "js" suffix.
export function normalizeSkill(skill: string): string {
  const cleaned = skill
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()

  const jsSuffixMatch = /^(.+?)\s?js$/.exec(cleaned)
  const stem = jsSuffixMatch?.[1]?.trim()
  if (stem) {
    return stem
  }

  return cleaned
}
