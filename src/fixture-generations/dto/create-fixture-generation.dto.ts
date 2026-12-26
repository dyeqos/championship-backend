import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  IsDateString,
  Matches,
} from 'class-validator';

export class CreateFixtureGenerationDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  stageId!: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  seed?: string;

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  startDate!: string;

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  endDate!: string;
}
