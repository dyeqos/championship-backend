import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ChampionshipModule } from './championship/championship.module';
import { ParametersModule } from './parameters/parameters.module';
import { CommonModule } from './common/common.module';
import { PlayersModule } from './players/players.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { TeamModule } from './team/team.module';
import { PersonsModule } from './persons/persons.module';
import { AdminModule } from './admin/admin.module';
import { envConfiguration } from './common/config/env.config';
import { JoiValidationSchema } from './common/tools/validations/joi.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [envConfiguration],
      validationSchema: JoiValidationSchema,
    }),
    MongooseModule.forRoot(process.env.MONGO_DB!, {
      dbName: process.env.NAME_DB!,
      authSource: process.env.SOURCE_DB!,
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
    ChampionshipModule,
    CommonModule,
    ParametersModule,
    PlayersModule,
    UsersModule,
    AuthModule,
    TeamModule,
    AdminModule,
    PersonsModule,
  ],
})
export class AppModule {}
