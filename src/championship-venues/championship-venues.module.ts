import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChampionshipVenuesService } from './championship-venues.service';
import { ChampionshipVenuesController } from './championship-venues.controller';
import { Venue } from 'src/venues/entities/venue.entity';
import { ChampionshipVenue } from './entities/championship-venue.entity';
import { Championship } from 'src/championship/entities/championship.orm-entity';

@Module({
  controllers: [ChampionshipVenuesController],
  providers: [ChampionshipVenuesService],
  imports: [TypeOrmModule.forFeature([ChampionshipVenue, Championship, Venue])],
})
export class ChampionshipVenuesModule {}
