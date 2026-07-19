"use client"

interface DecisionSelectorProps {
  onChange: (value: "apply") => void
}

export function DecisionSelector({ onChange }: DecisionSelectorProps) {
  return (
    <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <legend className="sr-only">What decision are you making?</legend>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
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
      <span className="text-xs text-neutral-400">More career decisions coming soon</span>
    </fieldset>
  )
}
