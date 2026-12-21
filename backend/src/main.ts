import { ValidationPipe } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"

import { appConfig } from "./app.config.js"
import { AppModule } from "./app.module.js"
import { ValidationError } from "./shared/errors/validation.error.js"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix("api")
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        throw new ValidationError(errors)
      }
    })
  )
  await app.listen(appConfig.port)
}
await bootstrap()
