import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParametersModule } from 'src/parameters/parameters.module';
import { ChampionshipService } from './championship.service';
import { ChampionshipController } from './championship.controller';
import { Championship } from './entities/championship.orm-entity';
import { Parameter } from 'src/parameters/entities/parameter.orm-entity';
import { FixtureGeneration } from 'src/fixture-generations/entities/fixture-generation.entity';

@Module({
  imports: [
    ConfigModule,
    ParametersModule,
    TypeOrmModule.forFeature([Championship, Parameter, FixtureGeneration]),
  ],
  controllers: [ChampionshipController],
  providers: [ChampionshipService],
})
export class ChampionshipModule {}
