import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  Logger
} from "@nestjs/common"
import { HttpAdapterHost } from "@nestjs/core"

import { ValidationError } from "../shared/errors/validation.error.js"

@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger("AllExceptionFilter")

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.httpAdapterHost
    const httpContext = host.switchToHttp()

    let statusCode, error, message, details
    if (exception instanceof ValidationError) {
      statusCode = exception.getStatus()
      const responseBody = exception.getResponse() as { error: string }
      error = responseBody.error
      message = exception.message
      details = exception.fieldErrors
    } else if (exception instanceof HttpException) {
      statusCode = exception.getStatus()
      const responseBody = exception.getResponse()
      error =
        typeof responseBody === "object"
          ? "error" in responseBody
            ? responseBody.error
            : exception.message
          : responseBody
      message = exception.message
      details = null
    } else {
      this.logger.error(exception)
      this.catch(new InternalServerErrorException(), host)
      return
    }
    httpAdapter.reply(
      httpContext.getResponse(),
      {
        statusCode,
        error,
        message,
        details,
        path: httpAdapter.getRequestUrl(httpContext.getRequest()),
        timestamp: new Date().toISOString()
      },
      statusCode
    )
  }
}
