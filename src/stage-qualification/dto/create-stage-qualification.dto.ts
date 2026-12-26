import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { QualificationSourceType } from '../enums/qualification-source-type.enum';

export class CreateStageQualificationDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sourceStageId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  targetStageId!: number;

  @IsEnum(QualificationSourceType)
  sourceType!: QualificationSourceType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sourceRank?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sourceMatchNumber?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  targetSlot!: number;
}
