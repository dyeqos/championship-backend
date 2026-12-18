import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

import { PersonsController } from './persons.controller';
import { PersonsService } from './persons.service';
import { Person } from 'src/persons/entities/person.orm-entity';

@Module({
  controllers: [PersonsController],
  providers: [PersonsService],
  imports: [ConfigModule, TypeOrmModule.forFeature([Person]), AuthModule],
})
export class PersonsModule {}
