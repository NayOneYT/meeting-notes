import axios from "axios"

import type { SummarizationResponseDto } from "./types"

export const api = {
  summarization: async (transcript: string) => {
    const response = await axios.post<SummarizationResponseDto>("/api/summarization", { transcript })
    return response.data
  }
}
