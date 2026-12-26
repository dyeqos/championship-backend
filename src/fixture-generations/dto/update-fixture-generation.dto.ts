import { PartialType } from '@nestjs/mapped-types';
import { CreateFixtureGenerationDto } from './create-fixture-generation.dto';

export class UpdateFixtureGenerationDto extends PartialType(CreateFixtureGenerationDto) {}
