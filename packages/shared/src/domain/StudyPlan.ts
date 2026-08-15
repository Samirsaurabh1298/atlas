export interface StudyDay {
  day: number
  focus: string
  hoursEstimate: number
  isMockInterview: boolean
}

export interface StudyPlan {
  days: StudyDay[]
}
