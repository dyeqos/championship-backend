import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateChampionshipStageDto } from './dto/create-championship-stage.dto';
import { UpdateChampionshipStageDto } from './dto/update-championship-stage.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, QueryFailedError, Repository } from 'typeorm';
import { ChampionshipStage } from './entities/championship-stage.entity';
import { Championship } from 'src/championship/entities/championship.orm-entity';
import { State } from 'src/common/enums/state.enum';
import { ChampionshipState } from 'src/championship/enums/championshipState.enum';
import { StageType } from './enums/stage-type.enum';
import { TieResolution } from './enums/tie-resolution.enum';

@Injectable()
export class ChampionshipStagesService {
  constructor(
    @InjectRepository(ChampionshipStage)
    private readonly stageRepository: Repository<ChampionshipStage>,

    @InjectRepository(Championship)
    private readonly championshipRepository: Repository<Championship>,
  ) {}

  async create(
    createChampionshipStageDto: CreateChampionshipStageDto,
  ): Promise<ChampionshipStage> {
    const championship = await this.championshipRepository.findOneBy({
      id: createChampionshipStageDto.championshipId,
      audState: State.ACTIVE,
    });

    if (!championship) {
      throw new NotFoundException('El campeonato no existe.');
    }

    if (championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden configurar fases de un campeonato en borrador.',
      );
    }

    const existingStage = await this.stageRepository.findOne({
      where: {
        championship: { id: championship.id },
        position: createChampionshipStageDto.position,
      },
    });

    if (existingStage) {
      throw new ConflictException(
        'Ya existe una fase con esa posición en el campeonato.',
      );
    }

    const stage = this.buildStage(createChampionshipStageDto, championship);

    try {
      return await this.stageRepository.save(stage);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Ya existe una fase con esa posición en el campeonato.',
        );
      }

      throw error;
    }
  }

  private buildStage(
    createChampionshipStageDto: CreateChampionshipStageDto,
    championship: Championship,
  ): ChampionshipStage {
    const isTableStage =
      createChampionshipStageDto.type === StageType.LEAGUE ||
      createChampionshipStageDto.type === StageType.GROUP;

    const requiredTeamCounts: Partial<Record<StageType, number>> = {
      [StageType.ROUND_OF_16]: 16,
      [StageType.QUARTER_FINAL]: 8,
      [StageType.SEMI_FINAL]: 4,
      [StageType.FINAL]: 2,
      [StageType.THIRD_PLACE]: 2,
    };

    const requiredTeamCount =
      requiredTeamCounts[createChampionshipStageDto.type];

    if (
      requiredTeamCount !== undefined &&
      createChampionshipStageDto.expectedTeamCount != null &&
      createChampionshipStageDto.expectedTeamCount !== requiredTeamCount
    ) {
      throw new BadRequestException(
        `Esta fase requiere ${requiredTeamCount} equipos.`,
      );
    }

    if (!isTableStage && createChampionshipStageDto.tieResolution == null) {
      throw new BadRequestException(
        'Debes indicar cómo se resolverán los empates.',
      );
    }

    if (
      !isTableStage &&
      createChampionshipStageDto.tieResolution === TieResolution.DRAW
    ) {
      throw new BadRequestException(
        'Una fase eliminatoria necesita definir un ganador.',
      );
    }

    const hasExtraTime =
      createChampionshipStageDto.tieResolution ===
      TieResolution.EXTRA_TIME_PENALTIES;

    if (
      hasExtraTime &&
      (!(
        createChampionshipStageDto.extraTimePeriods &&
        createChampionshipStageDto.extraTimePeriods > 0
      ) ||
        !(
          createChampionshipStageDto.extraTimeMinutes &&
          createChampionshipStageDto.extraTimeMinutes > 0
        ))
    ) {
      throw new BadRequestException(
        'Debes indicar la cantidad y duración de los períodos de prórroga.',
      );
    }

    if (
      !hasExtraTime &&
      ((createChampionshipStageDto.extraTimePeriods ?? 0) > 0 ||
        (createChampionshipStageDto.extraTimeMinutes ?? 0) > 0)
    ) {
      throw new BadRequestException(
        'La resolución seleccionada no contempla prórroga.',
      );
    }

    return this.stageRepository.create({
      championship,
      name: createChampionshipStageDto.name.trim(),
      type: createChampionshipStageDto.type,
      position: createChampionshipStageDto.position,
      expectedTeamCount:
        requiredTeamCount ??
        createChampionshipStageDto.expectedTeamCount ??
        null,

      roundsPerOpponent: isTableStage
        ? (createChampionshipStageDto.roundsPerOpponent ?? 1)
        : 1,
      matchLegs: isTableStage ? 1 : (createChampionshipStageDto.matchLegs ?? 1),

      matchPeriods: createChampionshipStageDto.matchPeriods ?? 2,
      periodMinutes: createChampionshipStageDto.periodMinutes ?? 25,
      halftimeMinutes: createChampionshipStageDto.halftimeMinutes ?? 10,
      slotBufferMinutes: createChampionshipStageDto.slotBufferMinutes ?? 10,
      minTeamRestMinutes: createChampionshipStageDto.minTeamRestMinutes ?? 60,
      minMatchesBetweenTeamMatches:
        createChampionshipStageDto.minMatchesBetweenTeamMatches ?? 1,

      winPoints: isTableStage
        ? (createChampionshipStageDto.winPoints ?? 3)
        : null,
      drawPoints: isTableStage
        ? (createChampionshipStageDto.drawPoints ?? 1)
        : null,
      lossPoints: isTableStage
        ? (createChampionshipStageDto.lossPoints ?? 0)
        : null,

      tieResolution: createChampionshipStageDto.tieResolution ?? null,
      extraTimePeriods: hasExtraTime
        ? createChampionshipStageDto.extraTimePeriods!
        : 0,
      extraTimeMinutes: hasExtraTime
        ? createChampionshipStageDto.extraTimeMinutes!
        : 0,
      penaltyKicks: createChampionshipStageDto.penaltyKicks ?? 5,

      audState: State.ACTIVE,
    });
  }

  async findAll(championshipId?: number): Promise<ChampionshipStage[]> {
    return this.stageRepository.find({
      where: {
        audState: State.ACTIVE,
        ...(championshipId != null
          ? { championship: { id: championshipId } }
          : {}),
      },
      relations: {
        championship: true,
      },
      order: {
        championship: { id: 'ASC' },
        position: 'ASC',
      },
    });
  }

  async findOne(id: number): Promise<ChampionshipStage> {
    const stage = await this.stageRepository.findOne({
      where: {
        id,
        audState: State.ACTIVE,
      },
      relations: {
        championship: true,
      },
    });

    if (!stage) {
      throw new NotFoundException(`La fase ${id} no existe.`);
    }

    return stage;
  }

  async update(
    id: number,
    updateChampionshipStageDto: UpdateChampionshipStageDto,
  ): Promise<ChampionshipStage> {
    const stage = await this.stageRepository.findOne({
      where: {
        id,
        audState: State.ACTIVE,
      },
      relations: {
        championship: true,
      },
    });

    if (!stage) {
      throw new NotFoundException(`La fase ${id} no existe.`);
    }

    if (stage.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden modificar fases de un campeonato en borrador.',
      );
    }

    const position = updateChampionshipStageDto.position ?? stage.position;

    const existingStage = await this.stageRepository.findOne({
      where: {
        championship: { id: stage.championship.id },
        position,
        id: Not(id),
      },
    });

    if (existingStage) {
      throw new ConflictException(
        'Ya existe otra fase con esa posición en el campeonato.',
      );
    }

    const mergedDto: CreateChampionshipStageDto = {
      championshipId: stage.championship.id,
      name: updateChampionshipStageDto.name ?? stage.name,
      type: stage.type,
      position,

      expectedTeamCount:
        updateChampionshipStageDto.expectedTeamCount ??
        stage.expectedTeamCount ??
        undefined,

      roundsPerOpponent:
        updateChampionshipStageDto.roundsPerOpponent ?? stage.roundsPerOpponent,

      matchLegs: updateChampionshipStageDto.matchLegs ?? stage.matchLegs,
      matchPeriods:
        updateChampionshipStageDto.matchPeriods ?? stage.matchPeriods,
      periodMinutes:
        updateChampionshipStageDto.periodMinutes ?? stage.periodMinutes,
      halftimeMinutes:
        updateChampionshipStageDto.halftimeMinutes ?? stage.halftimeMinutes,

      slotBufferMinutes:
        updateChampionshipStageDto.slotBufferMinutes ?? stage.slotBufferMinutes,

      minTeamRestMinutes:
        updateChampionshipStageDto.minTeamRestMinutes ??
        stage.minTeamRestMinutes,

      minMatchesBetweenTeamMatches:
        updateChampionshipStageDto.minMatchesBetweenTeamMatches ??
        stage.minMatchesBetweenTeamMatches,

      winPoints:
        updateChampionshipStageDto.winPoints ?? stage.winPoints ?? undefined,
      drawPoints:
        updateChampionshipStageDto.drawPoints ?? stage.drawPoints ?? undefined,
      lossPoints:
        updateChampionshipStageDto.lossPoints ?? stage.lossPoints ?? undefined,

      tieResolution:
        updateChampionshipStageDto.tieResolution ??
        stage.tieResolution ??
        undefined,

      extraTimePeriods:
        updateChampionshipStageDto.extraTimePeriods ??
        (updateChampionshipStageDto.tieResolution &&
        updateChampionshipStageDto.tieResolution !== stage.tieResolution
          ? 0
          : stage.extraTimePeriods),

      extraTimeMinutes:
        updateChampionshipStageDto.extraTimeMinutes ??
        (updateChampionshipStageDto.tieResolution &&
        updateChampionshipStageDto.tieResolution !== stage.tieResolution
          ? 0
          : stage.extraTimeMinutes),

      penaltyKicks:
        updateChampionshipStageDto.penaltyKicks ?? stage.penaltyKicks,
    };

    const updatedConfig = this.buildStage(mergedDto, stage.championship);

    Object.assign(stage, updatedConfig, {
      id: stage.id,
      createdAt: stage.createdAt,
      updatedAt: stage.updatedAt,
    });

    try {
      return await this.stageRepository.save(stage);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Ya existe otra fase con esa posición en el campeonato.',
        );
      }

      throw error;
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    const stage = await this.stageRepository.findOne({
      where: {
        id,
        audState: State.ACTIVE,
      },
      relations: {
        championship: true,
      },
    });

    if (!stage) {
      throw new NotFoundException(`La fase ${id} no existe.`);
    }

    if (stage.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden eliminar fases de un campeonato en borrador.',
      );
    }

    stage.audState = State.DELETE;

    await this.stageRepository.save(stage);

    return {
      message: 'Fase eliminada correctamente.',
    };
  }
}
