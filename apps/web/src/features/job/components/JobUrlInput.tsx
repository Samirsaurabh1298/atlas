"use client"

import { useId } from "react"
import { Input, Label } from "@atlas/ui"

interface JobUrlInputProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

export function JobUrlInput({ value, onChange, error }: JobUrlInputProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>Job URL</Label>
      <Input
        id={inputId}
        type="url"
        inputMode="url"
        placeholder="https://company.com/careers/senior-engineer"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
