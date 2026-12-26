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
import { StageQualificationService } from './stage-qualification.service';
import { CreateStageQualificationDto } from './dto/create-stage-qualification.dto';
import { UpdateStageQualificationDto } from './dto/update-stage-qualification.dto';

@Controller('stage-qualification')
export class StageQualificationController {
  constructor(
    private readonly stageQualificationService: StageQualificationService,
  ) {}

  @Post()
  create(@Body() createStageQualificationDto: CreateStageQualificationDto) {
    return this.stageQualificationService.create(createStageQualificationDto);
  }

  @Get()
  findAll(
    @Query('targetStageId', new ParseIntPipe({ optional: true }))
    targetStageId?: number,
  ) {
    return this.stageQualificationService.findAll(targetStageId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stageQualificationService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStageQualificationDto: UpdateStageQualificationDto,
  ) {
    return this.stageQualificationService.update(
      id,
      updateStageQualificationDto,
    );
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.stageQualificationService.remove(id);
  }
}
