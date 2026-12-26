import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StageQualificationService } from './stage-qualification.service';
import { StageQualificationController } from './stage-qualification.controller';
import { StageQualification } from './entities/stage-qualification.entity';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';

@Module({
  controllers: [StageQualificationController],
  providers: [StageQualificationService],
  imports: [TypeOrmModule.forFeature([StageQualification, ChampionshipStage])],
  exports: [StageQualificationService],
})
export class StageQualificationModule {}
