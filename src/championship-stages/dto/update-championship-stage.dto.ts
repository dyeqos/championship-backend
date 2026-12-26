import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateChampionshipStageDto } from './create-championship-stage.dto';

export class UpdateChampionshipStageDto extends PartialType(
  OmitType(CreateChampionshipStageDto, ['championshipId', 'type'] as const),
) {}
