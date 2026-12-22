import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from 'src/users/entities/user.orm-entity';
import { Person } from 'src/persons/entities/person.orm-entity';
import { Parameter } from 'src/parameters/entities/parameter.orm-entity';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Parameter, User, Person])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
