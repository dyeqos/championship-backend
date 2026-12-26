import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MatchesService } from './matches.service';
import { MatchesController } from './matches.controller';
import { Match } from './entities/match.entity';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { Team } from 'src/team/entities/team.orm-entity';
import { ChampionshipVenue } from 'src/championship-venues/entities/championship-venue.entity';

@Module({
  controllers: [MatchesController],
  providers: [MatchesService],
  imports: [
    TypeOrmModule.forFeature([
      Match,
      ChampionshipStage,
      Team,
      ChampionshipVenue,
    ]),
  ],
  exports: [MatchesService],
})
export class MatchesModule {}
