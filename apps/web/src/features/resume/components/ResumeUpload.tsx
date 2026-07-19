"use client"

import { useId, useRef } from "react"
import { CheckCircle2, FileUp, Lock } from "lucide-react"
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
      <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Upload Your Resume
      </label>
      {/*
        The dropzone itself carries no interactive role: the real interactive control is the
        native file input below it. Giving this wrapper `role="button"` + `tabIndex` would nest
        one interactive control inside another (axe-core's `nested-interactive` rule), which
        assistive tech can't operate reliably. Clicking/dragging onto the wrapper still works
        because it forwards to the (visually hidden but focusable) input.

        No custom onKeyDown is needed: the input is a normal (not tabIndex={-1}, not
        aria-hidden) focusable element, so Tab reaches it directly and every evergreen browser
        already opens the file picker on Enter/Space when a native <input type="file"> has
        focus. Don't reintroduce a wrapper button/keydown handler to "fix" this.

        The error state is deliberately split: the visible red border lives on this div (the
        thing a sighted user actually sees), while aria-invalid/aria-describedby live on the
        input (the thing assistive tech actually focuses). Don't collapse them onto one element
        — this file has already had two contradicting accessibility fixes; this is the settled
        answer.
      */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          handleFiles(event.dataTransfer.files)
        }}
        className={cn(
          "flex min-h-[160px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-neutral-300 px-4 py-7 text-center text-sm transition-colors hover:border-indigo-400 hover:bg-indigo-50/40 focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 dark:border-neutral-700 dark:hover:bg-indigo-950/30",
          error && "border-red-400 hover:border-red-400"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf"
          className="sr-only"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => handleFiles(event.target.files)}
        />
        <FileUp className="h-8 w-8 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <p className="font-medium text-indigo-600 dark:text-indigo-400">Drag and drop, or click to upload</p>
        <p className="text-xs text-neutral-400">PDF, up to 5MB</p>
        {value && (
          <p className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-sm text-neutral-500">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span className="font-medium text-indigo-700 dark:text-indigo-300">{value.name}</span> uploaded ·{" "}
            <span className="font-medium text-indigo-600 dark:text-indigo-400">Replace file</span>
          </p>
        )}
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-400">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Used only to generate this analysis — your file isn&apos;t stored.
        </p>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
