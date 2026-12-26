import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';

import { WeekDay } from '../enums/week-day.enum';

export class CreateChampionshipScheduleDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  @IsEnum(WeekDay)
  dayOfWeek!: WeekDay;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  startTime!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  endTime!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
