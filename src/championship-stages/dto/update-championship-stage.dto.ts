import { PartialType } from '@nestjs/mapped-types';
import { CreateChampionshipStageDto } from './create-championship-stage.dto';

export class UpdateChampionshipStageDto extends PartialType(CreateChampionshipStageDto) {}
