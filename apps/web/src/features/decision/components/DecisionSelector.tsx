"use client"

interface DecisionOption {
  id: string
  label: string
  enabled: boolean
}

const DECISION_OPTIONS: DecisionOption[] = [
  { id: "apply", label: "Should I apply?", enabled: true },
  { id: "rejected", label: "Why was I rejected?", enabled: false },
  { id: "follow-up", label: "Should I follow up?", enabled: false },
  { id: "negotiate", label: "Should I negotiate?", enabled: false }
]

interface DecisionSelectorProps {
  onChange: (value: "apply") => void
}

export function DecisionSelector({ onChange }: DecisionSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        What decision are you trying to make?
      </legend>
      <div className="flex flex-col gap-2">
        {DECISION_OPTIONS.map((option) => (
          <label
            key={option.id}
            className="flex items-center gap-3 rounded-md border border-neutral-200 px-4 py-3 text-sm has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 dark:border-neutral-800"
          >
            <input
              type="radio"
              name="decision"
              value={option.id}
              defaultChecked={option.id === "apply"}
              disabled={!option.enabled}
              onChange={() => option.enabled && onChange("apply")}
            />
            <span>{option.label}</span>
            {!option.enabled && <span className="text-xs text-neutral-400">Coming Soon</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
