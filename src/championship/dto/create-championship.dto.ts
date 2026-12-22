import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Matches,
  Min,
} from 'class-validator';
import {
  IsDateAfterOrEqual,
  IsGreaterThanOrEqual,
} from 'src/common/decorators';
import { stringDateRegex } from 'src/common/constants/regex.constant';
import { ChampionshipState } from '../enums/championshipState.enum';
import { Gender } from 'src/common/enums/gender.enum';

export class CreateChampionshipDto {
  @IsNumber()
  @Min(1)
  name!: number;

  @IsNotEmpty()
  @IsNumber()
  management!: number;

  @IsOptional()
  @IsNumber()
  version?: number;

  @IsNumber()
  @Min(1)
  category!: number;

  @IsNotEmpty()
  @IsEnum(Gender)
  gender!: Gender;

  @IsNotEmpty()
  @Matches(stringDateRegex, {
    message: 'Formato inválido, debe ser DD/MM/AAAA',
  })
  dateInit!: string;

  @IsOptional()
  @Matches(stringDateRegex, {
    message: 'Formato inválido, debe ser DD/MM/YYYY',
  })
  @IsDateAfterOrEqual('dateInit', {
    message:
      'La fecha de finalización debe ser mayor o igual a la fecha de inicio',
  })
  dateFinish?: string;

  @IsNumber()
  @Min(2)
  minTeams!: number;

  @IsNumber()
  @IsGreaterThanOrEqual('minTeams')
  maxTeams!: number;

  @IsOptional()
  @IsEnum(ChampionshipState)
  state?: ChampionshipState;

  @IsOptional()
  timezone?: string;
}
