import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateStageTiebreakRuleDto } from './create-stage-tiebreak-rule.dto';

export class UpdateStageTiebreakRuleDto extends PartialType(
  OmitType(CreateStageTiebreakRuleDto, ['stageId'] as const),
) {}
