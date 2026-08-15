import type { RecruiterPerspective } from "@atlas/shared"

export function RecruiterPerspectiveView({ recruiterPerspective }: { recruiterPerspective: RecruiterPerspective | null }) {
  if (!recruiterPerspective) {
    return null
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 text-sm">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">What&apos;s Attractive</h3>
          <ul className="flex flex-col gap-1 text-neutral-500 dark:text-neutral-400">
            {recruiterPerspective.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1.5 text-sm">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">Possible Concerns</h3>
          <ul className="flex flex-col gap-1 text-neutral-500 dark:text-neutral-400">
            {recruiterPerspective.concerns.length > 0 ? (
              recruiterPerspective.concerns.map((concern) => <li key={concern}>{concern}</li>)
            ) : (
              <li>No significant concerns identified.</li>
            )}
          </ul>
        </div>
      </div>
      {recruiterPerspective.confidenceBuilders.length > 0 && (
        <div className="flex flex-col gap-1.5 text-sm">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">What Would Improve Confidence</h3>
          <ul className="flex flex-col gap-1 text-neutral-500 dark:text-neutral-400">
            {recruiterPerspective.confidenceBuilders.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
