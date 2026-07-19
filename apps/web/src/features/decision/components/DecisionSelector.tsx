"use client"

interface DecisionSelectorProps {
  onChange: (value: "apply") => void
}

export function DecisionSelector({ onChange }: DecisionSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Start with one decision
      </legend>
      <div className="flex flex-col gap-2">
        <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
          <input
            type="radio"
            name="decision"
            value="apply"
            defaultChecked
            className="sr-only"
            onChange={() => onChange("apply")}
          />
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" aria-hidden="true" />
          Should I apply?
        </label>
        <p className="px-1 text-xs text-neutral-400">More career decisions are coming soon.</p>
      </div>
    </fieldset>
  )
}
