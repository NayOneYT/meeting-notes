import { Transform, Type } from "class-transformer"
import { IsArray, IsBoolean, IsNotEmpty, IsString, ValidateIf, ValidateNested } from "class-validator"

class SummarizeTaskDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  description: string

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @IsNotEmpty()
  assignee: string | null

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @IsNotEmpty()
  deadline: string | null
}

export class SummarizeResponseDto {
  @IsBoolean()
  success: boolean

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @IsNotEmpty()
  summary: string | null

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SummarizeTaskDto)
  tasks: SummarizeTaskDto[]
}
