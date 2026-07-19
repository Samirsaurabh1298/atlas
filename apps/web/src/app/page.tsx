"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ArrowRight } from "lucide-react"
import { Button, Spinner } from "@atlas/ui"
import { DecisionSelector } from "@/features/decision/components/DecisionSelector"
import { ResumeUpload } from "@/features/resume/components/ResumeUpload"
import { resumeFileSchema } from "@/features/resume/lib/resumeSchema"
import { JobUrlInput } from "@/features/job/components/JobUrlInput"
import { jobUrlSchema } from "@/features/job/lib/jobUrlSchema"
import { setPendingAnalysisRequest } from "@/features/opportunity/lib/pendingAnalysisRequest"

const homeFormSchema = z.object({
  resume: resumeFileSchema,
  jobUrl: jobUrlSchema
})

type HomeFormValues = z.infer<typeof homeFormSchema>

export default function HomePage() {
  const router = useRouter()
  const [isNavigating, setIsNavigating] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<HomeFormValues>({
    resolver: zodResolver(homeFormSchema),
    mode: "onChange",
    defaultValues: { jobUrl: "" }
  })

  function onSubmit(values: HomeFormValues) {
    setIsNavigating(true)
    setPendingAnalysisRequest({ file: values.resume, jobUrl: values.jobUrl })
    const params = new URLSearchParams({
      jobUrl: values.jobUrl,
      filename: values.resume.name
    })
    router.push(`/analysis?${params.toString()}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          Know whether to apply — Before you spend the time.
        </h1>
        <p className="max-w-md text-base text-neutral-500">
          Upload your resume and a job posting. Atlas compares both and gives you a clear Apply or Skip
          recommendation, with the reasoning behind it.
        </p>
      </div>

      {/*
        A card is normally out of bounds for this product ("no unnecessary cards"), but this one is
        a deliberate exception: it groups the entire decide -> upload -> submit task into one visible
        boundary, which is exactly the "clear task boundary" carve-out the card rule allows. Don't
        add further cards elsewhere on this reasoning alone - this one earns its place because the
        whole form is a single task; most things aren't.
      */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
        <DecisionSelector onChange={() => {}} />

        <div className="my-5 border-t border-neutral-200 dark:border-neutral-800" />

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <Controller
            control={control}
            name="resume"
            render={({ field }) => (
              <ResumeUpload value={field.value ?? null} onChange={field.onChange} error={errors.resume?.message} />
            )}
          />

          <div className="border-t border-neutral-200 dark:border-neutral-800" />

          <Controller
            control={control}
            name="jobUrl"
            render={({ field }) => (
              <JobUrlInput value={field.value} onChange={field.onChange} error={errors.jobUrl?.message} />
            )}
          />

          <div className="border-t border-neutral-200 dark:border-neutral-800" />

          <Button type="submit" disabled={!isValid || isNavigating}>
            {isNavigating ? (
              <>
                <Spinner className="mr-2 border-white/40 border-t-white" />
                Starting Analysis...
              </>
            ) : (
              <>
                Get My Recommendation
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>
      </div>
    </main>
  )
}
