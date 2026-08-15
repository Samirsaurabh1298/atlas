export function buildSkillsNeedingResourcesSection(skillsNeedingResources: string[]) {
  return {
    heading: "SKILLS NEEDING LEARNING RESOURCES (generate resources for exactly these skills, in this exact order)",
    data: skillsNeedingResources
  }
}
