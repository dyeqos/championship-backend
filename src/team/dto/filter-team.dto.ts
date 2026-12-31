import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { TeamState } from '../enums/team-state.enum';
import { Type } from 'class-transformer';

export class FilterTeamDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  championshipParamName?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsEnum(TeamState)
  state?: TeamState | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  management?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  category?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  version?: number | null;
}
