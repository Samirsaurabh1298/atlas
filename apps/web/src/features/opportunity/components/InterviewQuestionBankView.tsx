import type { InterviewQuestion, InterviewQuestionBank } from "@atlas/shared"
import { cn } from "@atlas/ui"

const DIFFICULTY_STYLES: Record<InterviewQuestion["difficulty"], string> = {
  Easy: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  Medium: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Hard: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
}

const CATEGORY_GROUPS: { key: keyof InterviewQuestionBank; label: string }[] = [
  { key: "technical", label: "Technical" },
  { key: "behavioral", label: "Behavioral" },
  { key: "systemDesign", label: "System Design" },
  { key: "coding", label: "Coding" },
  { key: "companySpecific", label: "Company-Specific" }
]

export function InterviewQuestionBankView({ interviewQuestions }: { interviewQuestions: InterviewQuestionBank }) {
  const groups = CATEGORY_GROUPS.map((group) => ({ ...group, questions: interviewQuestions[group.key] })).filter(
    (group) => group.questions.length > 0
  )

  if (groups.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-5">
      {groups.map((group, groupIndex) => (
        <div
          key={group.key}
          className="flex flex-col gap-3 opacity-0 [animation-fill-mode:both]"
          style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${groupIndex * 60}ms` }}
        >
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">{group.label}</h3>
          <ul className="flex flex-col gap-3">
            {group.questions.map((question) => (
              <li key={question.question} className="flex flex-col gap-1 text-sm">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", DIFFICULTY_STYLES[question.difficulty])}>
                    {question.difficulty}
                  </span>
                  <span className="font-medium text-neutral-900 dark:text-neutral-50">{question.question}</span>
                </span>
                <span className="text-neutral-500 dark:text-neutral-400">
                  Why asked: {question.whyAsked} — What they expect: {question.whatTheyExpect}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
