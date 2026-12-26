import { PartialType } from '@nestjs/mapped-types';
import { CreateMatchRescheduleDto } from './create-match-reschedule.dto';

export class UpdateMatchRescheduleDto extends PartialType(CreateMatchRescheduleDto) {}
