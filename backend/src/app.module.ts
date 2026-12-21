import { Module } from "@nestjs/common"
import { APP_FILTER } from "@nestjs/core"

import { AllExceptionFilter } from "./filters/all-exceptions.filter.js"
import { LlmModule } from "./modules/llm/llm.module.js"
import { SummarizationModule } from "./modules/summarization/summarization.module.js"

@Module({
  imports: [SummarizationModule, LlmModule],
  providers: [{ provide: APP_FILTER, useClass: AllExceptionFilter }]
})
export class AppModule {}
