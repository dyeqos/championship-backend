import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from './entities/team.orm-entity';
import { TeamMapper } from './mappers/team.mapper';
import { Person } from 'src/persons/entities/person.orm-entity';
import { Championship } from '../championship/entities/championship.orm-entity';
import { ChampionshipState } from '../championship/enums/championshipState.enum';
import { State } from 'src/common/enums/state.enum';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { FilterTeamDto } from './dto/filter-team.dto';
import { TeamState } from './enums/team-state.enum';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(Championship)
    private readonly championshipRepository: Repository<Championship>,
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
  ) {}

  async create(createTeamDto: CreateTeamDto) {
    const { championshipId, personId, colorId, ...teamData } = createTeamDto;

    const championshipEntity = await this.championshipRepository.findOne({
      where: { id: championshipId, audState: State.ACTIVE },
      relations: {
        category: true,
        name: true,
      },
    });

    if (!championshipEntity)
      throw new BadRequestException('El campeonato no existe');

    if (championshipEntity.state != ChampionshipState.DRAFT)
      throw new BadRequestException('El campeonato está en curso o finalizado');

    const personEntity = await this.personRepository.findOne({
      where: { id: personId, audState: State.ACTIVE },
    });

    if (!personEntity) throw new BadRequestException('El usuario no existe');

    try {
      const teamEntity = this.teamRepository.create({
        ...teamData,
        teamUser: personEntity,
        championship: championshipEntity,
        color: colorId != null ? { value: colorId } : null,
      });
      const savedTeam = await this.teamRepository.save(teamEntity);
      return TeamMapper.TeamMapper(savedTeam);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException('Error al registrar el equipo');
    }
  }

  async findAll(params: FilterTeamDto) {
    console.log(
      '%csrc\team\team.service.ts:64 params',
      'color: #007acc;',
      params,
    );
    const { championshipParamName, state, management, category, version } =
      params;
    const query = this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.teamUser', 'teamUser')
      .leftJoinAndSelect('team.championship', 'championship')
      .leftJoinAndSelect('championship.name', 'name')
      .leftJoinAndSelect('championship.category', 'category')
      .leftJoinAndSelect('team.color', 'color')
      .where('team.audState = :audState', { audState: State.ACTIVE });

    if (championshipParamName != null) {
      query.andWhere('championship.name = :championshipParamName', {
        championshipParamName,
      });
    }

    if (management != null) {
      query.andWhere('championship.management = :management', { management });
    }
    if (category != null) {
      query.andWhere('championship.category = :category', { category });
    }
    if (version != null) {
      query.andWhere('championship.version = :version', { version });
    }

    if (state != null) {
      query.andWhere('team.state = :state', { state });
    }

    const teams = await query.getMany();

    return TeamMapper.TeamListToResponse(teams);
  }

  async findTeamsByChampionship(championshipId: number) {
    const teams = await this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.teamUser', 'teamUser')
      .leftJoinAndSelect('team.championship', 'championship')
      .leftJoinAndSelect('championship.name', 'name')
      .leftJoinAndSelect('championship.category', 'category')
      .leftJoinAndSelect('team.color', 'color')
      .where('team.championship = :championshipId', { championshipId })
      .andWhere('team.audState = :audState', { audState: State.ACTIVE })
      .getMany();
    return TeamMapper.TeamListToResponse(teams);
  }

  findOne(id: number) {
    return `This action returns a #${id} team`;
  }

  update(id: number, updateTeamDto: UpdateTeamDto) {
    return `This action updates a #${id} team`;
  }

  remove(id: number) {
    return `This action removes a #${id} team`;
  }

  async approve(id: number) {
    const team = await this.teamRepository.findOne({
      where: { id, audState: State.ACTIVE },
      relations: { championship: true },
    });

    if (!team) {
      throw new NotFoundException('El equipo no existe.');
    }

    if (team.championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden aprobar equipos en campeonatos en borrador.',
      );
    }

    if (team.state === TeamState.ACTIVE) {
      return {
        message: 'El equipo ya está aprobado.',
        id: team.id,
        state: team.state,
      };
    }

    team.state = TeamState.ACTIVE;
    await this.teamRepository.save(team);

    return {
      message: 'Equipo aprobado correctamente.',
      id: team.id,
      state: team.state,
    };
  }
}
