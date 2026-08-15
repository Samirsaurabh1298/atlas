import type { InterviewTopicPrediction } from "@atlas/shared"
import { cn } from "@atlas/ui"

function toBecauseClause(reason: string): string {
  if (!reason) return reason
  return `Because ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`
}

function LikelihoodIndicator({ likelihood }: { likelihood: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1" role="img" aria-label={`${likelihood} out of 5 likelihood`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-1.5 w-4 rounded-full",
            index < likelihood ? "bg-indigo-500" : "bg-neutral-200 dark:bg-neutral-700"
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export function InterviewTopicsPrediction({ interviewTopics }: { interviewTopics: InterviewTopicPrediction[] }) {
  if (interviewTopics.length === 0) {
    return null
  }

  return (
    <ul className="flex flex-col gap-3.5">
      {interviewTopics.map((topic, index) => (
        <li
          key={topic.topic}
          className="flex items-start justify-between gap-3 text-sm opacity-0 [animation-fill-mode:both]"
          style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
        >
          <span>
            <span className="font-semibold text-neutral-900 dark:text-neutral-50">{topic.topic}</span>
            <span className="block leading-relaxed text-neutral-500 dark:text-neutral-400">
              {toBecauseClause(topic.reason)}
            </span>
          </span>
          <LikelihoodIndicator likelihood={topic.likelihood} />
        </li>
      ))}
    </ul>
  )
}
