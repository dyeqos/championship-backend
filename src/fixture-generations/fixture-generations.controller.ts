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
import { FixtureGenerationsService } from './fixture-generations.service';
import { CreateFixtureGenerationDto } from './dto/create-fixture-generation.dto';
import { UpdateFixtureGenerationDto } from './dto/update-fixture-generation.dto';

@Controller('fixture-generations')
export class FixtureGenerationsController {
  constructor(
    private readonly fixtureGenerationsService: FixtureGenerationsService,
  ) {}

  @Post()
  create(@Body() createFixtureGenerationDto: CreateFixtureGenerationDto) {
    return this.fixtureGenerationsService.create(createFixtureGenerationDto);
  }

  @Get()
  findAll() {
    return this.fixtureGenerationsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fixtureGenerationsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFixtureGenerationDto: UpdateFixtureGenerationDto,
  ) {
    return this.fixtureGenerationsService.update(
      id,
      updateFixtureGenerationDto,
    );
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fixtureGenerationsService.remove(id);
  }

  @Patch(':id/publish')
  publish(@Param('id', ParseIntPipe) id: number) {
    return this.fixtureGenerationsService.publish(id);
  }

  @Get('official/championships/:championshipId')
  findOfficialByChampionship(
    @Param('championshipId', ParseIntPipe) championshipId: number,
  ) {
    return this.fixtureGenerationsService.findOfficialByChampionship(
      championshipId,
    );
  }

  @Get('official/championships/:championshipId/rounds')
  findOfficialRounds(
    @Param('championshipId', ParseIntPipe) championshipId: number,
  ) {
    return this.fixtureGenerationsService.findOfficialRounds(championshipId);
  }
}
