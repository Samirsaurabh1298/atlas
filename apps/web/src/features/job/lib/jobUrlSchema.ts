import { z } from "zod"

export const jobUrlSchema = z
  .string()
  .trim()
  .min(1, { message: "Please enter a valid job URL." })
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:"
    } catch {
      return false
    }
  }, { message: "Please enter a valid job URL." })
