import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChampionshipService } from './championship.service';
import { ChampionshipController } from './championship.controller';
import { Championship } from './entities/championship.orm-entity';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Championship])],
  controllers: [ChampionshipController],
  providers: [ChampionshipService],
})
export class ChampionshipModule {}
