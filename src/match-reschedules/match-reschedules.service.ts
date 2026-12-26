import { Injectable } from '@nestjs/common';
import { CreateMatchRescheduleDto } from './dto/create-match-reschedule.dto';
import { UpdateMatchRescheduleDto } from './dto/update-match-reschedule.dto';

@Injectable()
export class MatchReschedulesService {
  create(createMatchRescheduleDto: CreateMatchRescheduleDto) {
    return 'This action adds a new matchReschedule';
  }

  findAll() {
    return `This action returns all matchReschedules`;
  }

  findOne(id: number) {
    return `This action returns a #${id} matchReschedule`;
  }

  update(id: number, updateMatchRescheduleDto: UpdateMatchRescheduleDto) {
    return `This action updates a #${id} matchReschedule`;
  }

  remove(id: number) {
    return `This action removes a #${id} matchReschedule`;
  }
}
