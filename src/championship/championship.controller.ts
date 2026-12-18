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
import { ChampionshipService } from './championship.service';
import { CreateChampionshipDto } from './dto/create-championship.dto';
import { UpdateChampionshipDto } from './dto/update-championship.dto';
import { ChampionshipResponse } from './interfaces/championship-response.interface';
import { FilterChampionshipDto } from './dto/filter-championship.dto';

@Controller('championship')
export class ChampionshipController {
  constructor(private readonly championshipService: ChampionshipService) {}

  @Post()
  create(@Body() createChampionshipDto: CreateChampionshipDto) {
    return this.championshipService.create(createChampionshipDto);
  }

  @Get()
  findAll(
    @Query() query: FilterChampionshipDto,
  ): Promise<ChampionshipResponse[]> {
    return this.championshipService.findAll(query);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ChampionshipResponse> {
    return this.championshipService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateChampionshipDto: UpdateChampionshipDto,
  ) {
    return this.championshipService.update(id, updateChampionshipDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.championshipService.remove(id);
  }
}
