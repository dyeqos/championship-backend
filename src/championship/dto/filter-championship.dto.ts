import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { ChampionshipState } from '../enums/championshipState.enum';
import { Type } from 'class-transformer';

export class FilterChampionshipDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  name?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  management?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  category?: number;

  @IsOptional()
  @Type(() => Number)
  @IsEnum(ChampionshipState)
  state?: ChampionshipState;
}
