"use client"

import { useId, useRef } from "react"
import { cn } from "@atlas/ui"

interface ResumeUploadProps {
  value: File | null
  onChange: (file: File | null) => void
  error?: string
}

export function ResumeUpload({ value, onChange, error }: ResumeUploadProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(files: FileList | null) {
    onChange(files?.[0] ?? null)
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Resume
      </label>
      {/* aria-invalid is a global ARIA state (WAI-ARIA 1.2 section 5.3) valid on any role, even
          though eslint-plugin-jsx-a11y's role-supports-aria-props data doesn't list it for "button". */}
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <div
        role="button"
        tabIndex={0}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          handleFiles(event.dataTransfer.files)
        }}
        className={cn(
          "flex min-h-[140px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 transition-colors hover:border-neutral-400 focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 dark:border-neutral-700",
          error && "border-red-400"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => handleFiles(event.target.files)}
        />
        {value ? (
          <p className="text-neutral-900 dark:text-neutral-50">
            <span className="font-medium">✓ Resume Ready</span>
            <br />
            <span>{value.name}</span>
          </p>
        ) : (
          <p>Drag and drop your resume, or click to browse (PDF, up to 5MB)</p>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
