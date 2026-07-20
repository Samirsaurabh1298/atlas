import { z } from "zod"

export const RawCandidateProfileSchema = z.object({
  name: z.string().min(1),
  yearsOfExperience: z.number().min(0),
  currentRole: z.string(),
  previousCompanies: z.array(z.string()),
  education: z.array(z.string()),
  primaryTechnologies: z.array(z.string()),
  secondaryTechnologies: z.array(z.string()),
  frameworks: z.array(z.string()),
  backendSkills: z.array(z.string()),
  frontendSkills: z.array(z.string()),
  cloud: z.array(z.string()),
  testing: z.array(z.string()),
  databases: z.array(z.string()),
  architecture: z.array(z.string()),
  leadership: z.array(z.string()),
  openSource: z.array(z.string()),
  domainExperience: z.array(z.string()),
  projects: z.array(z.string()),
  certifications: z.array(z.string())
})

export type RawCandidateProfile = z.infer<typeof RawCandidateProfileSchema>
