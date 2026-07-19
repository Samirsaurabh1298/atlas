"use client"

interface DecisionSelectorProps {
  onChange: (value: "apply") => void
}

export function DecisionSelector({ onChange }: DecisionSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Start with one decision
      </legend>
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-3 rounded-md border border-neutral-200 px-4 py-3 text-sm has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 dark:border-neutral-800">
          <input type="radio" name="decision" value="apply" defaultChecked onChange={() => onChange("apply")} />
          <span>Should I apply?</span>
        </label>
        <p className="px-1 text-xs text-neutral-400">More career decisions are coming soon.</p>
      </div>
    </fieldset>
  )
}
