import type { Company, Job } from "@atlas/shared"

export function buildJobContextSection(job: Job, company: Company) {
  return {
    heading: "JOB CONTEXT",
    data: {
      company: company.name,
      title: job.title,
      responsibilities: job.responsibilities,
      requiredSkills: job.requiredSkills,
      preferredSkills: job.preferredSkills,
      location: job.location,
      remoteType: job.remoteType,
      employmentType: job.employmentType,
      seniority: job.seniority,
      experienceRequired: job.experienceRequired,
      benefits: job.benefits,
      industry: job.industry
    }
  }
}
