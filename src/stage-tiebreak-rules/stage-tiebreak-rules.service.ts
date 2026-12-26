import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Not, Repository } from 'typeorm';
import { StageTiebreakRule } from './entities/stage-tiebreak-rule.entity';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { State } from 'src/common/enums/state.enum';
import { ChampionshipState } from 'src/championship/enums/championshipState.enum';
import { StageType } from 'src/championship-stages/enums/stage-type.enum';
import { CreateStageTiebreakRuleDto } from './dto/create-stage-tiebreak-rule.dto';
import { UpdateStageTiebreakRuleDto } from './dto/update-stage-tiebreak-rule.dto';

@Injectable()
export class StageTiebreakRulesService {
  constructor(
    @InjectRepository(StageTiebreakRule)
    private readonly ruleRepository: Repository<StageTiebreakRule>,

    @InjectRepository(ChampionshipStage)
    private readonly stageRepository: Repository<ChampionshipStage>,
  ) {}

  async create(
    createStageTiebreakRuleDto: CreateStageTiebreakRuleDto,
  ): Promise<StageTiebreakRule> {
    const stage = await this.stageRepository.findOne({
      where: {
        id: createStageTiebreakRuleDto.stageId,
        audState: State.ACTIVE,
      },
      relations: {
        championship: true,
      },
    });

    if (!stage) {
      throw new NotFoundException('La fase no existe.');
    }

    if (stage.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden configurar desempates en campeonatos en borrador.',
      );
    }

    if (stage.type !== StageType.LEAGUE && stage.type !== StageType.GROUP) {
      throw new BadRequestException(
        'Los criterios de tabla se configuran en fases de liga o grupos.',
      );
    }

    const existingRule = await this.ruleRepository.findOne({
      where: [
        {
          stage: { id: stage.id },
          priority: createStageTiebreakRuleDto.priority,
        },
        {
          stage: { id: stage.id },
          criterion: createStageTiebreakRuleDto.criterion,
        },
      ],
    });

    if (existingRule) {
      throw new ConflictException(
        'Ya existe esa prioridad o criterio en la fase.',
      );
    }

    const rule = this.ruleRepository.create({
      stage,
      criterion: createStageTiebreakRuleDto.criterion,
      priority: createStageTiebreakRuleDto.priority,
    });

    try {
      return await this.ruleRepository.save(rule);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Ya existe esa prioridad o criterio en la fase.',
        );
      }

      throw error;
    }
  }

  async findAll(stageId?: number): Promise<StageTiebreakRule[]> {
    return this.ruleRepository.find({
      where: {
        stage: {
          audState: State.ACTIVE,
          ...(stageId != null ? { id: stageId } : {}),
        },
      },
      relations: {
        stage: true,
      },
      order: {
        stage: { id: 'ASC' },
        priority: 'ASC',
      },
    });
  }

  async findOne(id: number): Promise<StageTiebreakRule> {
    const rule = await this.ruleRepository.findOne({
      where: {
        id,
        stage: { audState: State.ACTIVE },
      },
      relations: {
        stage: { championship: true },
      },
    });

    if (!rule) {
      throw new NotFoundException('La regla de desempate no existe.');
    }

    return rule;
  }

  async update(
    id: number,
    dto: UpdateStageTiebreakRuleDto,
  ): Promise<StageTiebreakRule> {
    const rule = await this.findOne(id);

    if (rule.stage.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden modificar reglas en campeonatos en borrador.',
      );
    }

    const priority = dto.priority ?? rule.priority;
    const criterion = dto.criterion ?? rule.criterion;

    const existing = await this.ruleRepository.findOne({
      where: [
        {
          stage: { id: rule.stage.id },
          priority,
          id: Not(id),
        },
        {
          stage: { id: rule.stage.id },
          criterion,
          id: Not(id),
        },
      ],
    });

    if (existing) {
      throw new ConflictException(
        'Ya existe esa prioridad o criterio en la fase.',
      );
    }

    rule.priority = priority;
    rule.criterion = criterion;

    try {
      return await this.ruleRepository.save(rule);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Ya existe esa prioridad o criterio en la fase.',
        );
      }

      throw error;
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    const rule = await this.findOne(id);

    if (rule.stage.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden eliminar reglas en campeonatos en borrador.',
      );
    }

    await this.ruleRepository.remove(rule);

    return {
      message: 'Regla de desempate eliminada correctamente.',
    };
  }
}
