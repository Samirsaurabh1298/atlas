"use client"

import { useId } from "react"
import { Link } from "lucide-react"
import { Input, Label } from "@atlas/ui"

interface JobUrlInputProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

export function JobUrlInput({ value, onChange, error }: JobUrlInputProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`

  return (
    <div className="flex flex-col gap-1.5">
      {/* Secondary to the resume upload above it: label is hidden and the leading icon plus
          placeholder carry the meaning, so the two inputs don't read as an equal-weight pair. */}
      <Label htmlFor={inputId} className="sr-only">
        Job URL
      </Label>
      <div className="relative">
        <Link
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
          aria-hidden="true"
        />
        <Input
          id={inputId}
          type="url"
          inputMode="url"
          placeholder="Paste the job posting URL"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperId}
          className="pl-9"
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : (
        <p id={helperId} className="text-xs text-neutral-400">
          Works with LinkedIn, Indeed, Greenhouse, or any company careers page.
        </p>
      )}
    </div>
  )
}
