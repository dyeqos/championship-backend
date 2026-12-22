import { Injectable } from '@nestjs/common';
import { CreateChampionshipStageDto } from './dto/create-championship-stage.dto';
import { UpdateChampionshipStageDto } from './dto/update-championship-stage.dto';

@Injectable()
export class ChampionshipStagesService {
  create(createChampionshipStageDto: CreateChampionshipStageDto) {
    return 'This action adds a new championshipStage';
  }

  findAll() {
    return `This action returns all championshipStages`;
  }

  findOne(id: number) {
    return `This action returns a #${id} championshipStage`;
  }

  update(id: number, updateChampionshipStageDto: UpdateChampionshipStageDto) {
    return `This action updates a #${id} championshipStage`;
  }

  remove(id: number) {
    return `This action removes a #${id} championshipStage`;
  }
}
