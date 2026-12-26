import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Match } from './entities/match.entity';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { Team } from 'src/team/entities/team.orm-entity';
import { ChampionshipVenue } from 'src/championship-venues/entities/championship-venue.entity';
import { State } from 'src/common/enums/state.enum';
import { CreateMatchDto } from './dto/create-match.dto';
import { UpdateMatchDto } from './dto/update-match.dto';

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match)
    private readonly matchRepository: Repository<Match>,

    @InjectRepository(ChampionshipStage)
    private readonly stageRepository: Repository<ChampionshipStage>,

    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,

    @InjectRepository(ChampionshipVenue)
    private readonly championshipVenueRepository: Repository<ChampionshipVenue>,
  ) {}

  async create(createMatchDto: CreateMatchDto) {
    if (
      Boolean(createMatchDto.scheduledStart) !==
      Boolean(createMatchDto.scheduledEnd)
    ) {
      throw new BadRequestException(
        'Debes indicar tanto el inicio como el fin del partido.',
      );
    }

    const scheduledStart = createMatchDto.scheduledStart
      ? new Date(createMatchDto.scheduledStart)
      : null;
    const scheduledEnd = createMatchDto.scheduledEnd
      ? new Date(createMatchDto.scheduledEnd)
      : null;

    if (scheduledStart && scheduledEnd && scheduledEnd <= scheduledStart) {
      throw new BadRequestException(
        'El fin del partido debe ser posterior a su inicio.',
      );
    }

    const stage = await this.stageRepository.findOne({
      where: {
        id: createMatchDto.stageId,
        audState: State.ACTIVE,
      },
      relations: {
        championship: true,
      },
    });

    if (!stage) {
      throw new NotFoundException('La fase no existe.');
    }

    const existingMatch = await this.matchRepository.findOne({
      where: {
        stage: { id: stage.id },
        matchNumber: createMatchDto.matchNumber,
        fixtureGeneration: IsNull(),
      },
    });

    if (existingMatch) {
      throw new ConflictException(
        'Ese número de partido ya está usado en la fase.',
      );
    }

    const homeTeam = createMatchDto.homeTeamId
      ? await this.teamRepository.findOne({
          where: {
            id: createMatchDto.homeTeamId,
            audState: State.ACTIVE,
          },
          relations: {
            championship: true,
          },
        })
      : null;

    if (createMatchDto.homeTeamId && !homeTeam) {
      throw new NotFoundException('El equipo local no existe o está inactivo.');
    }

    const awayTeam = createMatchDto.awayTeamId
      ? await this.teamRepository.findOne({
          where: {
            id: createMatchDto.awayTeamId,
            audState: State.ACTIVE,
          },
          relations: {
            championship: true,
          },
        })
      : null;

    if (createMatchDto.awayTeamId && !awayTeam) {
      throw new NotFoundException(
        'El equipo visitante no existe o está inactivo.',
      );
    }

    const championshipId = stage.championship.id;

    if (homeTeam && homeTeam.championship.id !== championshipId) {
      throw new BadRequestException(
        'El equipo local no pertenece al campeonato de la fase.',
      );
    }

    if (awayTeam && awayTeam.championship.id !== championshipId) {
      throw new BadRequestException(
        'El equipo visitante no pertenece al campeonato de la fase.',
      );
    }

    if (homeTeam && awayTeam && homeTeam.id === awayTeam.id) {
      throw new BadRequestException(
        'Un equipo no puede jugar contra sí mismo.',
      );
    }

    const championshipVenue = createMatchDto.championshipVenueId
      ? await this.championshipVenueRepository.findOne({
          where: {
            id: createMatchDto.championshipVenueId,
            isActive: true,
            audState: State.ACTIVE,
          },
          relations: {
            championship: true,
          },
        })
      : null;

    if (createMatchDto.championshipVenueId && !championshipVenue) {
      throw new NotFoundException(
        'La cancha no existe o no está activa para el campeonato.',
      );
    }

    if (
      championshipVenue &&
      championshipVenue.championship.id !== championshipId
    ) {
      throw new BadRequestException(
        'La cancha no está asociada al campeonato de la fase.',
      );
    }

    const match = this.matchRepository.create({
      stage,
      homeTeam,
      awayTeam,
      championshipVenue,
      matchNumber: createMatchDto.matchNumber,
      legNumber: createMatchDto.legNumber ?? 1,
      scheduledStart,
      scheduledEnd,
    });

    return this.matchRepository.save(match);
  }

  findAll() {
    return this.matchRepository.find({
      where: { audState: State.ACTIVE },
      relations: {
        stage: true,
        homeTeam: true,
        awayTeam: true,
        championshipVenue: {
          venue: true,
        },
      },
      order: {
        stage: { position: 'ASC' },
        matchNumber: 'ASC',
      },
    });
  }

  async findOne(id: number): Promise<Match> {
    const match = await this.matchRepository.findOne({
      where: {
        id,
        audState: State.ACTIVE,
      },
      relations: {
        stage: true,
        homeTeam: true,
        awayTeam: true,
        championshipVenue: {
          venue: true,
        },
      },
    });

    if (!match) {
      throw new NotFoundException(`No existe el partido ${id}.`);
    }

    return match;
  }

  update(id: number, updateMatchDto: UpdateMatchDto) {
    return `This action updates a #${id} match`;
  }

  remove(id: number) {
    return `This action removes a #${id} match`;
  }
}
