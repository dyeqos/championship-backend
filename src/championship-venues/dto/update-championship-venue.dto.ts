import { PartialType } from '@nestjs/mapped-types';
import { CreateChampionshipVenueDto } from './create-championship-venue.dto';

export class UpdateChampionshipVenueDto extends PartialType(CreateChampionshipVenueDto) {}
