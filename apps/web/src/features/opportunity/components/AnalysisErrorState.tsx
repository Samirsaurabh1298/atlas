import { TriangleAlert } from "lucide-react"
import { Button } from "@atlas/ui"

interface AnalysisErrorStateProps {
  message: string
  onRetry: () => void
}

export function AnalysisErrorState({ message, onRetry }: AnalysisErrorStateProps) {
  return (
    <main
      role="alert"
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center sm:py-16"
    >
      <TriangleAlert className="h-10 w-10 text-amber-500" aria-hidden="true" />
      <h1 className="text-2xl font-semibold tracking-tight">We hit a snag</h1>
      <p className="max-w-md text-base text-neutral-500">{message}</p>
      <Button type="button" onClick={onRetry} className="sm:w-auto">
        Try Again
      </Button>
    </main>
  )
}
