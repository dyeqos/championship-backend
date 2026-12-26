import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MatchReschedulesService } from './match-reschedules.service';
import { CreateMatchRescheduleDto } from './dto/create-match-reschedule.dto';
import { UpdateMatchRescheduleDto } from './dto/update-match-reschedule.dto';

@Controller('match-reschedules')
export class MatchReschedulesController {
  constructor(private readonly matchReschedulesService: MatchReschedulesService) {}

  @Post()
  create(@Body() createMatchRescheduleDto: CreateMatchRescheduleDto) {
    return this.matchReschedulesService.create(createMatchRescheduleDto);
  }

  @Get()
  findAll() {
    return this.matchReschedulesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.matchReschedulesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMatchRescheduleDto: UpdateMatchRescheduleDto) {
    return this.matchReschedulesService.update(+id, updateMatchRescheduleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.matchReschedulesService.remove(+id);
  }
}
