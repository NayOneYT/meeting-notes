import { Transform } from "class-transformer"
import { IsString, Length } from "class-validator"

const MIN_LENGTH = 50
const MAX_LENGTH = 30000

export class SummarizeDto {
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @Length(MIN_LENGTH, MAX_LENGTH)
  transcript: string
}
