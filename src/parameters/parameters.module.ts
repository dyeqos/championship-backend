import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParametersService } from './parameters.service';
import { ParametersController } from './parameters.controller';
import { Parameter } from './entities/parameter.orm-entity';

@Module({
  controllers: [ParametersController],
  providers: [ParametersService],
  imports: [ConfigModule, TypeOrmModule.forFeature([Parameter])],
  exports: [ParametersService],
})
export class ParametersModule {}
