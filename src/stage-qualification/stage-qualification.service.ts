import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository, Not } from 'typeorm';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { StageQualification } from './entities/stage-qualification.entity';
import { State } from 'src/common/enums/state.enum';
import { ChampionshipState } from 'src/championship/enums/championshipState.enum';
import { QualificationSourceType } from './enums/qualification-source-type.enum';
import { StageType } from 'src/championship-stages/enums/stage-type.enum';
import { CreateStageQualificationDto } from './dto/create-stage-qualification.dto';
import { UpdateStageQualificationDto } from './dto/update-stage-qualification.dto';

@Injectable()
export class StageQualificationService {
  constructor(
    @InjectRepository(StageQualification)
    private readonly qualificationRepository: Repository<StageQualification>,

    @InjectRepository(ChampionshipStage)
    private readonly stageRepository: Repository<ChampionshipStage>,
  ) {}
  async create(dto: CreateStageQualificationDto): Promise<StageQualification> {
    return this.saveQualification(dto);
  }
  async saveQualification(
    createStageQualificationDto: CreateStageQualificationDto,
    id?: number,
  ): Promise<StageQualification> {
    const {
      sourceStageId,
      targetStageId,
      sourceType,
      sourceRank,
      sourceMatchNumber,
      targetSlot,
    } = createStageQualificationDto;

    if (sourceStageId === targetStageId) {
      throw new BadRequestException(
        'La fase de origen y destino deben ser diferentes.',
      );
    }

    const sourceStage = await this.stageRepository.findOne({
      where: {
        id: sourceStageId,
        audState: State.ACTIVE,
      },
      relations: { championship: true },
    });

    const targetStage = await this.stageRepository.findOne({
      where: {
        id: targetStageId,
        audState: State.ACTIVE,
      },
      relations: { championship: true },
    });

    if (!sourceStage || !targetStage) {
      throw new NotFoundException('La fase de origen o destino no existe.');
    }

    if (sourceStage.championship.id !== targetStage.championship.id) {
      throw new BadRequestException(
        'Ambas fases deben pertenecer al mismo campeonato.',
      );
    }

    if (sourceStage.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden configurar clasificaciones en borrador.',
      );
    }

    if (sourceStage.position >= targetStage.position) {
      throw new BadRequestException(
        'La fase de destino debe ser posterior a la de origen.',
      );
    }

    if (
      targetStage.expectedTeamCount != null &&
      targetSlot > targetStage.expectedTeamCount
    ) {
      throw new BadRequestException(
        'La plaza supera la cantidad de equipos del destino.',
      );
    }

    if (sourceType === QualificationSourceType.STANDING) {
      if (sourceRank == null || sourceMatchNumber != null) {
        throw new BadRequestException(
          'STANDING requiere sourceRank y no admite sourceMatchNumber.',
        );
      }

      if (
        sourceStage.type !== StageType.LEAGUE &&
        sourceStage.type !== StageType.GROUP
      ) {
        throw new BadRequestException(
          'El origen por posición requiere una fase de liga o grupos.',
        );
      }

      if (
        sourceStage.expectedTeamCount != null &&
        sourceRank > sourceStage.expectedTeamCount
      ) {
        throw new BadRequestException(
          'El puesto supera la cantidad de equipos del origen.',
        );
      }
    } else {
      if (sourceMatchNumber == null || sourceRank != null) {
        throw new BadRequestException(
          'Debes indicar sourceMatchNumber sin sourceRank.',
        );
      }

      if (
        sourceStage.type === StageType.LEAGUE ||
        sourceStage.type === StageType.GROUP
      ) {
        throw new BadRequestException(
          'El origen por resultado requiere una fase eliminatoria.',
        );
      }

      if (sourceStage.matchLegs !== 1) {
        throw new BadRequestException(
          'La clasificación por resultado de ida y vuelta aún no está configurada.',
        );
      }

      if (sourceStage.expectedTeamCount != null) {
        const totalMatches = Math.floor(sourceStage.expectedTeamCount / 2);

        if (sourceMatchNumber > totalMatches) {
          throw new BadRequestException(
            `La fase de origen tiene ${totalMatches} partidos previstos.`,
          );
        }
      }
    }

    const existingSlot = await this.qualificationRepository.findOne({
      where: {
        targetStage: { id: targetStageId },
        targetSlot,
        ...(id != null ? { id: Not(id) } : {}),
      },
    });

    if (existingSlot) {
      throw new ConflictException('La plaza de destino ya tiene una regla.');
    }

    const existingSource = await this.qualificationRepository.findOne({
      where: {
        sourceStage: { id: sourceStageId },
        sourceType,
        ...(sourceType === QualificationSourceType.STANDING
          ? { sourceRank }
          : { sourceMatchNumber }),
        ...(id != null ? { id: Not(id) } : {}),
      },
    });

    if (existingSource) {
      throw new ConflictException(
        'Ese puesto o resultado ya tiene una clasificación asignada.',
      );
    }

    const qualification = this.qualificationRepository.create({
      ...(id != null ? { id } : {}),
      sourceStage,
      targetStage,
      sourceType,
      sourceRank: sourceRank ?? null,
      sourceMatchNumber: sourceMatchNumber ?? null,
      targetSlot,
    });

    try {
      return await this.qualificationRepository.save(qualification);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'El origen o la plaza de destino ya está ocupado.',
        );
      }

      throw error;
    }
  }

  async findAll(targetStageId?: number): Promise<StageQualification[]> {
    return this.qualificationRepository.find({
      where: {
        sourceStage: { audState: State.ACTIVE },
        targetStage: {
          audState: State.ACTIVE,
          ...(targetStageId != null ? { id: targetStageId } : {}),
        },
      },
      relations: {
        sourceStage: true,
        targetStage: true,
      },
      order: {
        targetStage: { id: 'ASC' },
        targetSlot: 'ASC',
      },
    });
  }

  async findOne(id: number): Promise<StageQualification> {
    const qualification = await this.qualificationRepository.findOne({
      where: {
        id,
        sourceStage: { audState: State.ACTIVE },
        targetStage: { audState: State.ACTIVE },
      },
      relations: {
        sourceStage: { championship: true },
        targetStage: { championship: true },
      },
    });

    if (!qualification) {
      throw new NotFoundException('La regla de clasificación no existe.');
    }

    return qualification;
  }

  async update(
    id: number,
    dto: UpdateStageQualificationDto,
  ): Promise<StageQualification> {
    const qualification = await this.findOne(id);

    const sourceType = dto.sourceType ?? qualification.sourceType;
    const sameType = sourceType === qualification.sourceType;

    const mergedDto: CreateStageQualificationDto = {
      sourceStageId: qualification.sourceStage.id,
      targetStageId: qualification.targetStage.id,
      sourceType,
      targetSlot: dto.targetSlot ?? qualification.targetSlot,

      sourceRank:
        dto.sourceRank ??
        (sameType ? (qualification.sourceRank ?? undefined) : undefined),

      sourceMatchNumber:
        dto.sourceMatchNumber ??
        (sameType ? (qualification.sourceMatchNumber ?? undefined) : undefined),
    };

    return this.saveQualification(mergedDto, id);
  }

  async remove(id: number): Promise<{ message: string }> {
    const qualification = await this.findOne(id);

    if (
      qualification.sourceStage.championship.state !== ChampionshipState.DRAFT
    ) {
      throw new BadRequestException(
        'Solo se pueden eliminar clasificaciones en campeonatos en borrador.',
      );
    }

    await this.qualificationRepository.remove(qualification);

    return {
      message: 'Regla de clasificación eliminada correctamente.',
    };
  }
}
