import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { StageTiebreakRulesService } from './stage-tiebreak-rules.service';
import { CreateStageTiebreakRuleDto } from './dto/create-stage-tiebreak-rule.dto';
import { UpdateStageTiebreakRuleDto } from './dto/update-stage-tiebreak-rule.dto';

@Controller('stage-tiebreak-rules')
export class StageTiebreakRulesController {
  constructor(
    private readonly stageTiebreakRulesService: StageTiebreakRulesService,
  ) {}

  @Post()
  create(@Body() createStageTiebreakRuleDto: CreateStageTiebreakRuleDto) {
    return this.stageTiebreakRulesService.create(createStageTiebreakRuleDto);
  }

  @Get()
  findAll(
    @Query('stageId', new ParseIntPipe({ optional: true }))
    stageId?: number,
  ) {
    return this.stageTiebreakRulesService.findAll(stageId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stageTiebreakRulesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStageTiebreakRuleDto: UpdateStageTiebreakRuleDto,
  ) {
    return this.stageTiebreakRulesService.update(
      id,
      updateStageTiebreakRuleDto,
    );
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.stageTiebreakRulesService.remove(id);
  }
}
