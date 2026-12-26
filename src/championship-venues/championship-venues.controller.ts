import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ChampionshipVenuesService } from './championship-venues.service';
import { CreateChampionshipVenueDto } from './dto/create-championship-venue.dto';
import { UpdateChampionshipVenueDto } from './dto/update-championship-venue.dto';

@Controller('championship-venues')
export class ChampionshipVenuesController {
  constructor(private readonly championshipVenuesService: ChampionshipVenuesService) {}

  @Post()
  create(@Body() createChampionshipVenueDto: CreateChampionshipVenueDto) {
    return this.championshipVenuesService.create(createChampionshipVenueDto);
  }

  @Get()
  findAll() {
    return this.championshipVenuesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.championshipVenuesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChampionshipVenueDto: UpdateChampionshipVenueDto) {
    return this.championshipVenuesService.update(+id, updateChampionshipVenueDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.championshipVenuesService.remove(+id);
  }
}
