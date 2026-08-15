"use client"

import { useState } from "react"
import type { InterviewQuestion } from "@atlas/shared"
import { ArrowRight } from "lucide-react"
import { cn } from "@atlas/ui"

const DIFFICULTY_STYLES: Record<InterviewQuestion["difficulty"], string> = {
  Easy: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  Medium: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Hard: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
}

const INITIAL_VISIBLE_COUNT = 5

export function MockInterviewList({ mockInterview }: { mockInterview: InterviewQuestion[] }) {
  const [expanded, setExpanded] = useState(false)

  if (mockInterview.length === 0) {
    return null
  }

  const hasMore = mockInterview.length > INITIAL_VISIBLE_COUNT
  const visibleQuestions = expanded ? mockInterview : mockInterview.slice(0, INITIAL_VISIBLE_COUNT)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Mock Interview ({mockInterview.length} questions, easiest first)
        </h3>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 transition-colors duration-200 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            {expanded ? "Show fewer questions" : `View all ${mockInterview.length} questions`}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <ol className="flex flex-col gap-3 text-sm">
        {visibleQuestions.map((question, index) => (
          <li key={question.question} className="flex items-start gap-3">
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", DIFFICULTY_STYLES[question.difficulty])}>
                {question.difficulty}
              </span>
              <span className="text-neutral-900 dark:text-neutral-50">{question.question}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
