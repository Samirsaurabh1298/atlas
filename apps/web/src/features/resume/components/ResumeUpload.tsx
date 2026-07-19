"use client"

import { useId, useRef } from "react"
import { CheckCircle2, ShieldCheck, Upload } from "lucide-react"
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
      {/* Label is visually hidden: the surface below states its own purpose ("Upload your
          resume"), so a separate visible form-label would just add settings-page noise. The
          label still associates with the input for assistive tech. */}
      <label htmlFor={inputId} className="sr-only">
        Resume
      </label>
      {/*
        The surface carries no interactive role: the real control is the native file input
        inside it. Giving this wrapper role="button" + tabIndex would nest one interactive
        control inside another (axe-core's nested-interactive rule). Clicking/dragging works
        because it forwards to the (visually hidden but focusable) input, which every evergreen
        browser opens on Enter/Space when focused. aria-invalid/aria-describedby live on the
        input (what AT focuses); the visible error border lives on this div (what a sighted user
        sees). This is the settled answer — don't re-nest interactivity or move the aria props.
      */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          handleFiles(event.dataTransfer.files)
        }}
        className={cn(
          "flex min-h-[168px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-8 text-center transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/40",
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
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-800 dark:ring-neutral-700">
          {value ? (
            <CheckCircle2 className="h-6 w-6 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          ) : (
            <Upload className="h-6 w-6 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          )}
        </span>
        {value ? (
          <div className="flex flex-col gap-0.5">
            <p className="font-medium text-neutral-900 dark:text-neutral-50">{value.name}</p>
            <p className="text-sm text-neutral-500">
              Uploaded · <span className="font-medium text-indigo-600 dark:text-indigo-400">Replace file</span>
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            <p className="text-base font-medium text-neutral-900 dark:text-neutral-50">Upload your resume</p>
            <p className="text-sm text-neutral-500">Drag and drop, or click to browse · PDF, up to 5MB</p>
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <p className="flex items-center gap-1.5 text-xs text-neutral-400">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Used only to generate this analysis — your file isn&apos;t stored.
      </p>
    </div>
  )
}
