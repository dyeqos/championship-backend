import { Module } from '@nestjs/common';
import { MatchReschedulesService } from './match-reschedules.service';
import { MatchReschedulesController } from './match-reschedules.controller';

@Module({
  controllers: [MatchReschedulesController],
  providers: [MatchReschedulesService],
})
export class MatchReschedulesModule {}
