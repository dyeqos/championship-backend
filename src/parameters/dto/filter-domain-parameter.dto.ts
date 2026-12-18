import { IsEnum, IsNotEmpty } from 'class-validator';
import { ParamDomain } from '../enums/param-domain.enum';

export class FilterDomainParameterDto {
  @IsNotEmpty()
  @IsEnum(ParamDomain)
  domain!: ParamDomain;
}
