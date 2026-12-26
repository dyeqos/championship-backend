import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FixtureGenerationsService } from './fixture-generations.service';
import { FixtureGenerationsController } from './fixture-generations.controller';
import { FixtureGeneration } from './entities/fixture-generation.entity';

@Module({
  controllers: [FixtureGenerationsController],
  providers: [FixtureGenerationsService],
  imports: [TypeOrmModule.forFeature([FixtureGeneration])],
  exports: [FixtureGenerationsService],
})
export class FixtureGenerationsModule {}
