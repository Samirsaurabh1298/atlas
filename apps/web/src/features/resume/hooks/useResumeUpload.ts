import { useCallback, useState } from "react"
import { resumeFileSchema } from "../lib/resumeSchema"

interface UseResumeUploadResult {
  file: File | null
  error: string | null
  selectFile: (file: File | null) => void
}

export function useResumeUpload(): UseResumeUploadResult {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const selectFile = useCallback((candidate: File | null) => {
    if (!candidate) {
      setFile(null)
      setError(null)
      return
    }

    const result = resumeFileSchema.safeParse(candidate)
    if (!result.success) {
      setFile(null)
      setError(result.error.issues[0]?.message ?? "Please upload a PDF resume.")
      return
    }

    setFile(result.data)
    setError(null)
  }, [])

  return { file, error, selectFile }
}
