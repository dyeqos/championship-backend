import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChampionshipStagesService } from './championship-stages.service';
import { ChampionshipStagesController } from './championship-stages.controller';
import { ChampionshipStage } from './entities/championship-stage.entity';
import { Championship } from 'src/championship/entities/championship.orm-entity';

@Module({
  controllers: [ChampionshipStagesController],
  providers: [ChampionshipStagesService],
  imports: [TypeOrmModule.forFeature([ChampionshipStage, Championship])],
  exports: [ChampionshipStagesService],
})
export class ChampionshipStagesModule {}
