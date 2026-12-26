import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateStageQualificationDto } from './create-stage-qualification.dto';

export class UpdateStageQualificationDto extends PartialType(
  OmitType(CreateStageQualificationDto, [
    'sourceStageId',
    'targetStageId',
  ] as const),
) {}
