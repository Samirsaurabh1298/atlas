import { z } from "zod"

export const RawJobExtractionSchema = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  responsibilities: z.array(z.string()),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  location: z.string(),
  employmentType: z.string(),
  experienceRequired: z.string()
})

export type RawJobExtraction = z.infer<typeof RawJobExtractionSchema>
