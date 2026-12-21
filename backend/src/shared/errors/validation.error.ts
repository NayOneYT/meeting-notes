import { BadRequestException } from "@nestjs/common"
import { ValidationError as ClassValidatorValidationError } from "class-validator"

export class ValidationError extends BadRequestException {
  public readonly fieldErrors: Record<string, string> = {}

  constructor(private readonly errors: ClassValidatorValidationError[]) {
    super("Validation failed")
    errors.forEach((error) => {
      this.fieldErrors[error.property] = error.constraints ? Object.values(error.constraints)[0] : "children error"
    })
  }
}
