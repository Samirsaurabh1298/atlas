import { z } from "zod"

export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024

export const resumeFileSchema = z
  .instanceof(File)
  .refine((file) => file.type === "application/pdf", {
    message: "Please upload a PDF resume."
  })
  .refine((file) => file.size <= MAX_RESUME_SIZE_BYTES, {
    message: "Resume size must be less than 5 MB."
  })
