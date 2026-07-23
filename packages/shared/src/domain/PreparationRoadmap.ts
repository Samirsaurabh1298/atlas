export interface PreparationTask {
  order: number
  action: string
  hoursEstimate: number
}

export interface PreparationRoadmap {
  tasks: PreparationTask[]
  totalHoursEstimate: number
}
