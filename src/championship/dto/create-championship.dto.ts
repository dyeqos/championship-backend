import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsTimeZone,
  Matches,
  Min,
} from 'class-validator';
import {
  IsDateAfterOrEqual,
  IsGreaterThanOrEqual,
} from 'src/common/decorators';
import { isoDateRegex } from 'src/common/constants/regex.constant';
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
  @Matches(isoDateRegex, {
    message: 'Formato inválido, debe ser AAAA-MM-DD',
  })
  dateInit!: string;

  @IsOptional()
  @Matches(isoDateRegex, {
    message: 'Formato inválido, debe ser AAAA-MM-DD',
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
  @IsTimeZone()
  timezone?: string;
}
