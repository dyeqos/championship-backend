import { Type } from 'class-transformer';
import { IsEnum, IsInt, Min } from 'class-validator';
import { StageTiebreakCriterion } from '../enums/stage-tiebreak-criterion.enum';

export class CreateStageTiebreakRuleDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  stageId!: number;

  @IsEnum(StageTiebreakCriterion)
  criterion!: StageTiebreakCriterion;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  priority!: number;
}
