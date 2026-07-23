import type { InterviewTopicPrediction } from "@atlas/shared"
import { MessagesSquare, Star } from "lucide-react"
import { cn } from "@atlas/ui"

function toBecauseClause(reason: string): string {
  if (!reason) return reason
  return `Because ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`
}

function StarRating({ likelihood }: { likelihood: number }) {
  return (
    <span className="flex shrink-0 items-center gap-0.5" role="img" aria-label={`${likelihood} out of 5 likelihood`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "h-3.5 w-3.5",
            index < likelihood ? "fill-indigo-500 text-indigo-500" : "text-neutral-300 dark:text-neutral-700"
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export function InterviewTopicsPrediction({ interviewTopics }: { interviewTopics: InterviewTopicPrediction[] }) {
  return (
    <section aria-labelledby="interview-topics-heading" className="flex flex-col gap-3">
      <h2 id="interview-topics-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
          <MessagesSquare className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        </span>
        Likely Interview Topics
      </h2>
      {interviewTopics.length > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {interviewTopics.map((topic) => (
            <li key={topic.topic} className="flex items-start justify-between gap-3 text-sm">
              <span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-50">{topic.topic}</span>
                <span className="block text-neutral-500 dark:text-neutral-400">{toBecauseClause(topic.reason)}</span>
              </span>
              <StarRating likelihood={topic.likelihood} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-400">No interview topics could be predicted for this role.</p>
      )}
    </section>
  )
}
