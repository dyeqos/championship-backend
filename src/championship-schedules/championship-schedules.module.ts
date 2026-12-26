import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChampionshipSchedulesService } from './championship-schedules.service';
import { ChampionshipSchedulesController } from './championship-schedules.controller';
import { ChampionshipSchedule } from './entities/championship-schedule.entity';
import { Championship } from 'src/championship/entities/championship.orm-entity';

@Module({
  controllers: [ChampionshipSchedulesController],
  providers: [ChampionshipSchedulesService],
  imports: [TypeOrmModule.forFeature([ChampionshipSchedule, Championship])],
})
export class ChampionshipSchedulesModule {}
