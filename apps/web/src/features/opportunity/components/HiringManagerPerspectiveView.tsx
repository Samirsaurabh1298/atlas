import type { HiringManagerPerspective } from "@atlas/shared"
import { cn } from "@atlas/ui"

export function HiringManagerPerspectiveView({
  hiringManagerPerspective
}: {
  hiringManagerPerspective: HiringManagerPerspective | null
}) {
  if (!hiringManagerPerspective) {
    return null
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">
        <span
          className={cn(
            "mr-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            hiringManagerPerspective.wouldInterview
              ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
              : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
          )}
        >
          {hiringManagerPerspective.wouldInterview ? "Would Interview" : "Would Not Interview Yet"}
        </span>
        <span className="text-neutral-500 dark:text-neutral-400">{hiringManagerPerspective.reasoning}</span>
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 text-sm">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">Strengths</h3>
          <ul className="flex flex-col gap-1 text-neutral-500 dark:text-neutral-400">
            {hiringManagerPerspective.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1.5 text-sm">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">Concerns</h3>
          <ul className="flex flex-col gap-1 text-neutral-500 dark:text-neutral-400">
            {hiringManagerPerspective.concerns.length > 0 ? (
              hiringManagerPerspective.concerns.map((concern) => <li key={concern}>{concern}</li>)
            ) : (
              <li>No significant concerns identified.</li>
            )}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 text-sm">
        <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">Questions They&apos;d Ask</h3>
        <ul className="flex flex-col gap-1 text-neutral-500 dark:text-neutral-400">
          {hiringManagerPerspective.questionsTheyWouldAsk.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
