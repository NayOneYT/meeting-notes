import { Body, Controller, Post } from "@nestjs/common"

import { SummarizeDto, SummarizeResponseDto } from "./dto/index.js"
import { SummarizationService } from "./summarization.service.js"

@Controller("summarization")
export class SummarizationController {
  constructor(private readonly summarizationSetvice: SummarizationService) {}

  @Post()
  async summarize(@Body() dto: SummarizeDto): Promise<SummarizeResponseDto> {
    return this.summarizationSetvice.summarize(dto.transcript)
  }
}
