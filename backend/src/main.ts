import { NestFactory } from "@nestjs/core"

import { appConfig } from "./app.config.js"
import { AppModule } from "./app.module.js"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix("api")
  await app.listen(appConfig.port)
}
await bootstrap()
