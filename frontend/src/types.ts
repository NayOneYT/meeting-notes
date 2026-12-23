export type Task = {
  description: string
  assignee: string | null
  deadline: string | null
}

export type SummarizationResponseDto = {
  success: boolean
  summary: string | null
  tasks: Task[]
}
