import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './entities/user.orm-entity';
import { Person } from 'src/persons/entities/person.orm-entity';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports: [ConfigModule, TypeOrmModule.forFeature([User, Person]), AuthModule],
})
export class UsersModule {}
