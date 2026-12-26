import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StageTiebreakRulesService } from './stage-tiebreak-rules.service';
import { StageTiebreakRulesController } from './stage-tiebreak-rules.controller';
import { StageTiebreakRule } from './entities/stage-tiebreak-rule.entity';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';

@Module({
  controllers: [StageTiebreakRulesController],
  providers: [StageTiebreakRulesService],
  imports: [TypeOrmModule.forFeature([StageTiebreakRule, ChampionshipStage])],
  exports: [StageTiebreakRulesService],
})
export class StageTiebreakRulesModule {}
