import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';
import { Team } from './entities/team.orm-entity';
import { Person } from 'src/persons/entities/person.orm-entity';
import { Championship } from 'src/championship/entities/championship.orm-entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Person, Team, Championship]),
  ],
  controllers: [TeamController],
  providers: [TeamService],
})
export class TeamModule {}
