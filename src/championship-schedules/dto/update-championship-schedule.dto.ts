import { PartialType } from '@nestjs/mapped-types';
import { CreateChampionshipScheduleDto } from './create-championship-schedule.dto';

export class UpdateChampionshipScheduleDto extends PartialType(
  CreateChampionshipScheduleDto,
) {}
