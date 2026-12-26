import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateMatchDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  stageId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  matchNumber!: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  legNumber?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  homeTeamId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  awayTeamId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  championshipVenueId?: number;

  @IsOptional()
  @IsDateString()
  scheduledStart?: string;

  @IsOptional()
  @IsDateString()
  scheduledEnd?: string;
}
