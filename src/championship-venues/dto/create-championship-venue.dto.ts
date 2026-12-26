import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CreateChampionshipVenueDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  championshipId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  venueId!: number;
}
