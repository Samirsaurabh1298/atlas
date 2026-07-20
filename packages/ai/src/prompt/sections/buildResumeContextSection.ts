import type { CandidateProfile } from "@atlas/shared"

export function buildResumeContextSection(candidateProfile: CandidateProfile) {
  return {
    heading: "CANDIDATE PROFILE",
    data: {
      name: candidateProfile.name,
      yearsOfExperience: candidateProfile.yearsOfExperience,
      currentRole: candidateProfile.currentRole,
      previousCompanies: candidateProfile.previousCompanies,
      education: candidateProfile.education,
      primaryTechnologies: candidateProfile.primaryTechnologies,
      secondaryTechnologies: candidateProfile.secondaryTechnologies,
      frameworks: candidateProfile.frameworks,
      backendSkills: candidateProfile.backendSkills,
      frontendSkills: candidateProfile.frontendSkills,
      cloud: candidateProfile.cloud,
      testing: candidateProfile.testing,
      databases: candidateProfile.databases,
      architecture: candidateProfile.architecture,
      leadership: candidateProfile.leadership,
      openSource: candidateProfile.openSource,
      domainExperience: candidateProfile.domainExperience,
      projects: candidateProfile.projects,
      certifications: candidateProfile.certifications
    }
  }
}
