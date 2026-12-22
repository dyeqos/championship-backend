import { Module } from '@nestjs/common';
import { ChampionshipStagesService } from './championship-stages.service';
import { ChampionshipStagesController } from './championship-stages.controller';

@Module({
  controllers: [ChampionshipStagesController],
  providers: [ChampionshipStagesService],
})
export class ChampionshipStagesModule {}
