import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ChampionshipModule } from './championship/championship.module';
import { ChampionshipStagesModule } from './championship-stages/championship-stages.module';
import { ParametersModule } from './parameters/parameters.module';
import { CommonModule } from './common/common.module';
import { PlayersModule } from './players/players.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { TeamModule } from './team/team.module';
import { PersonsModule } from './persons/persons.module';
import { AdminModule } from './admin/admin.module';
import { JoiValidationSchema } from './common/tools/validations/joi.validation';
import { ChampionshipSchedulesModule } from './championship-schedules/championship-schedules.module';
import { VenuesModule } from './venues/venues.module';
import { ChampionshipVenuesModule } from './championship-venues/championship-venues.module';
import { StageQualificationModule } from './stage-qualification/stage-qualification.module';
import { StageTiebreakRulesModule } from './stage-tiebreak-rules/stage-tiebreak-rules.module';
import { MatchesModule } from './matches/matches.module';
import { FixtureGenerationsModule } from './fixture-generations/fixture-generations.module';
import { MatchReschedulesModule } from './match-reschedules/match-reschedules.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: JoiValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    AdminModule,
    AuthModule,
    ChampionshipModule,
    ChampionshipStagesModule,
    CommonModule,
    ParametersModule,
    PersonsModule,
    PlayersModule,
    TeamModule,
    UsersModule,
    ChampionshipSchedulesModule,
    VenuesModule,
    ChampionshipVenuesModule,
    StageQualificationModule,
    StageTiebreakRulesModule,
    MatchesModule,
    FixtureGenerationsModule,
    MatchReschedulesModule,
  ],
})
export class AppModule {}
