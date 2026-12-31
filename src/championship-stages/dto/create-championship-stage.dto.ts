import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { StageType } from '../enums/stage-type.enum';
import { TieResolution } from '../enums/tie-resolution.enum';

export class CreateChampionshipStageDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  championshipId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsEnum(StageType)
  type!: StageType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  position!: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  expectedTeamCount?: number;

  // Liga o grupos
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  roundsPerOpponent?: number;

  // Eliminación directa
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  matchLegs?: number;

  // Duración del partido
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  matchPeriods?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  periodMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  halftimeMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  slotBufferMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minTeamRestMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minMatchesBetweenTeamMatches?: number;

  // Puntos de clasificación
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  winPoints?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  drawPoints?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  lossPoints?: number;

  // Resolución de empates
  @IsOptional()
  @IsEnum(TieResolution)
  tieResolution?: TieResolution;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  extraTimePeriods?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  extraTimeMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  penaltyKicks?: number;
}
