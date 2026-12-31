import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ChampionshipSchedulesService } from './championship-schedules.service';
import { CreateChampionshipScheduleDto } from './dto/create-championship-schedule.dto';
import { UpdateChampionshipScheduleDto } from './dto/update-championship-schedule.dto';

@Controller('championship-schedules')
export class ChampionshipSchedulesController {
  constructor(
    private readonly championshipSchedulesService: ChampionshipSchedulesService,
  ) {}

  @Post(':championshipId')
  create(
    @Param('championshipId', ParseIntPipe) championshipId: number,
    @Body() createChampionshipScheduleDto: CreateChampionshipScheduleDto,
  ) {
    return this.championshipSchedulesService.create(
      championshipId,
      createChampionshipScheduleDto,
    );
  }

  @Get()
  findAll() {
    return this.championshipSchedulesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.championshipSchedulesService.findOne(+id);
  }

  @Patch(':championshipId')
  update(
    @Param('championshipId', ParseIntPipe) id: number,
    @Body() updateChampionshipScheduleDto: UpdateChampionshipScheduleDto,
  ) {
    return this.championshipSchedulesService.update(
      id,
      updateChampionshipScheduleDto,
    );
  }

  @Patch('deactivate/:championshipId')
  deactivate(@Param('championshipId', ParseIntPipe) id: number) {
    return this.championshipSchedulesService.deactivate(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.championshipSchedulesService.remove(+id);
  }

  @Get('championship/:championshipId')
  findByChampionship(
    @Param('championshipId', ParseIntPipe) championshipId: number,
  ) {
    return this.championshipSchedulesService.findByChampionship(championshipId);
  }
}
