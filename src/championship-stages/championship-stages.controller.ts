import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ChampionshipStagesService } from './championship-stages.service';
import { CreateChampionshipStageDto } from './dto/create-championship-stage.dto';
import { UpdateChampionshipStageDto } from './dto/update-championship-stage.dto';

@Controller('championship-stages')
export class ChampionshipStagesController {
  constructor(
    private readonly championshipStagesService: ChampionshipStagesService,
  ) {}

  @Post()
  create(@Body() createChampionshipStageDto: CreateChampionshipStageDto) {
    return this.championshipStagesService.create(createChampionshipStageDto);
  }

  @Get()
  findAllfindAll(
    @Query('championshipId', new ParseIntPipe({ optional: true }))
    championshipId?: number,
  ) {
    return this.championshipStagesService.findAll(championshipId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.championshipStagesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateChampionshipStageDto: UpdateChampionshipStageDto,
  ) {
    return this.championshipStagesService.update(
      id,
      updateChampionshipStageDto,
    );
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.championshipStagesService.remove(id);
  }
}
