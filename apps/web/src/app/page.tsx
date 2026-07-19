"use client"

import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ArrowRight } from "lucide-react"
import { Button } from "@atlas/ui"
import { DecisionSelector } from "@/features/decision/components/DecisionSelector"
import { ResumeUpload } from "@/features/resume/components/ResumeUpload"
import { resumeFileSchema } from "@/features/resume/lib/resumeSchema"
import { JobUrlInput } from "@/features/job/components/JobUrlInput"
import { jobUrlSchema } from "@/features/job/lib/jobUrlSchema"

const homeFormSchema = z.object({
  resume: resumeFileSchema,
  jobUrl: jobUrlSchema
})

type HomeFormValues = z.infer<typeof homeFormSchema>

export default function HomePage() {
  const router = useRouter()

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
    const params = new URLSearchParams({
      jobUrl: values.jobUrl,
      filename: values.resume.name
    })
    router.push(`/analysis?${params.toString()}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Know whether to apply — before you spend the time.
          </h1>
          <p className="max-w-xl text-lg text-neutral-500">
            Upload your resume, paste a job posting, and get a clear Apply-or-Skip recommendation — with the
            reasoning behind it.
          </p>
        </div>
        <DecisionSelector onChange={() => {}} />
      </div>

      {/*
        The form is composed as a single "composer surface": you hand Atlas two inputs (resume,
        job URL) and the CTA is the decisive send, seated in its own footer region. The surface
        earns its enclosure by expressing the product's one task (inputs -> decision) rather than
        merely wrapping controls. Do not add further enclosures elsewhere on this reasoning alone.
      */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <Controller
            control={control}
            name="resume"
            render={({ field }) => (
              <ResumeUpload value={field.value ?? null} onChange={field.onChange} error={errors.resume?.message} />
            )}
          />
          <Controller
            control={control}
            name="jobUrl"
            render={({ field }) => (
              <JobUrlInput value={field.value} onChange={field.onChange} error={errors.jobUrl?.message} />
            )}
          />
        </div>
        <div className="border-t border-neutral-200 bg-neutral-50/60 px-6 py-4 sm:px-8 dark:border-neutral-800 dark:bg-neutral-950/40">
          <Button type="submit" disabled={!isValid} className="h-12 w-full text-base sm:w-full">
            Get My Recommendation
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </form>
    </main>
  )
}
