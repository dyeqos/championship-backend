import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Matches,
  Min,
} from 'class-validator';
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
  dateFinish?: string;

  @IsOptional()
  @IsEnum(ChampionshipState)
  state?: ChampionshipState;
}
