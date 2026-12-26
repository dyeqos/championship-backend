import { PickType, PartialType } from '@nestjs/mapped-types';
import { CreateChampionshipDto } from './create-championship.dto';

export class UpdateChampionshipDto extends PartialType(
  PickType(CreateChampionshipDto, [
    'dateInit',
    'dateFinish',
    'minTeams',
    'maxTeams',
    'timezone',
  ] as const),
) {}
