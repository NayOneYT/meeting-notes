import { Module } from "@nestjs/common"

import { LlmModule } from "../llm/llm.module.js"
import { SummarizationController } from "./summarization.controller.js"
import { SummarizationService } from "./summarization.service.js"

@Module({
  imports: [LlmModule],
  controllers: [SummarizationController],
  providers: [SummarizationService]
})
export class SummarizationModule {}
