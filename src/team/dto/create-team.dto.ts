import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TeamState } from '../enums/team-state.enum';

export class CreateTeamDto {
  @IsNotEmpty()
  @MaxLength(50)
  @MinLength(3)
  name!: string;

  @IsNotEmpty()
  @IsNumber()
  personId!: number;

  @IsNotEmpty()
  @IsNumber()
  championshipId!: number;

  @IsOptional()
  @IsEnum(TeamState)
  state?: TeamState;

  @IsOptional()
  @IsNumber()
  colorId?: number;
}
