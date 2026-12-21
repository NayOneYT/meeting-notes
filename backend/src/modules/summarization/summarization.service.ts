import { BadGatewayException, Injectable } from "@nestjs/common"
import { plainToInstance } from "class-transformer"
import { validate } from "class-validator"

import { LlmService } from "../llm/llm.service.js"
import { SummarizeResponseDto } from "./dto/index.js"

@Injectable()
export class SummarizationService {
  constructor(private readonly llmService: LlmService) {}

  async summarize(transcript: string): Promise<SummarizeResponseDto> {
    const rawResult = await this.llmService.summarize(transcript)
    let parsed: unknown
    try {
      parsed = JSON.parse(rawResult)
    } catch {
      throw new BadGatewayException("LLM returned an incorrect response.")
    }
    const result = plainToInstance(SummarizeResponseDto, parsed)
    const errors = await validate(result, {
      whitelist: true,
      forbidNonWhitelisted: true
    })
    if (
      errors.length !== 0 ||
      (!result.success && (result.summary || result.tasks.length !== 0)) ||
      (result.success && !result.summary)
    )
      throw new BadGatewayException("LLM returned an incorrect response.")
    return result
  }
}
