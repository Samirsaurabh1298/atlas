import { z } from "zod"
import { ResumeSuggestionTypeSchema } from "@atlas/shared"

export const RawRecruiterPerspectiveSchema = z.object({
  concerns: z.array(z.string().min(1)).min(1).max(4),
  strengths: z.array(z.string().min(1)).min(1).max(4),
  confidenceBuilders: z.array(z.string().min(1)).min(1).max(4)
})

export const RawHiringManagerPerspectiveSchema = z.object({
  wouldInterview: z.boolean(),
  reasoning: z.string().min(1),
  concerns: z.array(z.string().min(1)).min(1).max(4),
  strengths: z.array(z.string().min(1)).min(1).max(4),
  questionsTheyWouldAsk: z.array(z.string().min(1)).min(2).max(5)
})

export const RawResumeOptimizationSuggestionSchema = z.object({
  type: ResumeSuggestionTypeSchema,
  suggestion: z.string().min(1),
  rationale: z.string().min(1)
})

export const RawCompanyResearchBriefSchema = z.object({
  overview: z.string().min(1),
  engineeringCulture: z.string().min(1),
  // The model doesn't reliably cap itself at 8 despite the prompt asking for it — truncating a
  // longer, genuinely-generated list is a safe normalization (it never fabricates data), unlike
  // the min(1), which we can't relax without accepting an empty stack.
  likelyTechStack: z
    .array(z.string().min(1))
    .min(1)
    .transform((stack) => stack.slice(0, 8)),
  productsAndFocus: z.string().min(1),
  whatToExpectInInterviews: z.string().min(1)
})

export const RawPerspectiveContentSchema = z.object({
  recruiterPerspective: RawRecruiterPerspectiveSchema,
  hiringManagerPerspective: RawHiringManagerPerspectiveSchema,
  resumeOptimization: z.array(RawResumeOptimizationSuggestionSchema).min(3).max(6),
  companyResearch: RawCompanyResearchBriefSchema
})

export type RawPerspectiveContent = z.infer<typeof RawPerspectiveContentSchema>
