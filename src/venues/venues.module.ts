import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VenuesService } from './venues.service';
import { VenuesController } from './venues.controller';
import { Venue } from './entities/venue.entity';

@Module({
  controllers: [VenuesController],
  providers: [VenuesService],
  imports: [TypeOrmModule.forFeature([Venue])],
})
export class VenuesModule {}
