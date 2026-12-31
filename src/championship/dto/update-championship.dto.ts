import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateChampionshipDto } from './create-championship.dto';

export class UpdateChampionshipDto extends PartialType(
  PickType(CreateChampionshipDto, [
    'name',
    'category',
    'gender',
    'management',
    'dateInit',
    'dateFinish',
    'minTeams',
    'maxTeams',
    'timezone',
  ] as const),
) {}
