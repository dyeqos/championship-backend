import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ChampionshipStagesService } from './championship-stages.service';
import { CreateChampionshipStageDto } from './dto/create-championship-stage.dto';
import { UpdateChampionshipStageDto } from './dto/update-championship-stage.dto';

@Controller('championship-stages')
export class ChampionshipStagesController {
  constructor(private readonly championshipStagesService: ChampionshipStagesService) {}

  @Post()
  create(@Body() createChampionshipStageDto: CreateChampionshipStageDto) {
    return this.championshipStagesService.create(createChampionshipStageDto);
  }

  @Get()
  findAll() {
    return this.championshipStagesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.championshipStagesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChampionshipStageDto: UpdateChampionshipStageDto) {
    return this.championshipStagesService.update(+id, updateChampionshipStageDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.championshipStagesService.remove(+id);
  }
}
