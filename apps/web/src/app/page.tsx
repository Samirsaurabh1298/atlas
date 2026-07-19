"use client"

import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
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
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Atlas</h1>
        <p className="text-xl text-neutral-700 dark:text-neutral-300">
          Know whether to apply — before you spend the time.
        </p>
        <p className="text-base text-neutral-500">
          Upload your resume and a job posting. Atlas compares both and gives you a clear Apply or Skip
          recommendation, with the reasoning behind it.
        </p>
      </div>

      <div className="mt-4">
        <DecisionSelector onChange={() => {}} />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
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
        <Button type="submit" disabled={!isValid}>
          Get My Recommendation
        </Button>
      </form>
    </main>
  )
}
