import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  isDateBefore,
  stringToDate,
  isDateBeforeToday,
} from 'src/common/tools/utils/date.util';
import { ChampionshipMapper } from './mappers/championship.mapper';
import { Championship } from './entities/championship.orm-entity';
import { FixtureGeneration } from 'src/fixture-generations/entities/fixture-generation.entity';
import { State } from 'src/common/enums/state.enum';
import { CreateChampionshipDto } from './dto/create-championship.dto';
import { UpdateChampionshipDto } from './dto/update-championship.dto';
import { FilterChampionshipDto } from './dto/filter-championship.dto';
import { ChampionshipResponse } from './interfaces/championship-response.interface';
import { ParamDomain } from 'src/parameters/enums/param-domain.enum';
import { ParametersService } from 'src/parameters/parameters.service';
import { ChampionshipState } from './enums/championshipState.enum';
import { FixtureGenerationStatus } from 'src/fixture-generations/enums/fixture-generation-status.enum';

@Injectable()
export class ChampionshipService {
  constructor(
    @InjectRepository(Championship)
    private readonly championshipRepository: Repository<Championship>,
    @InjectRepository(FixtureGeneration)
    private readonly generationRepository: Repository<FixtureGeneration>,

    private readonly parametersService: ParametersService,
  ) {}

  async create(
    createChampionshipDto: CreateChampionshipDto,
  ): Promise<ChampionshipResponse> {
    // validar si ya esta registrado el torneo
    const {
      name,
      management,
      category,
      gender,
      dateInit,
      dateFinish,
      ...rest
    } = createChampionshipDto;

    const [nameParameter, categoryParameter] = await Promise.all([
      this.parametersService.getValidParameter(name, ParamDomain.CHAMPIONSHIP),
      this.parametersService.getValidParameter(category, ParamDomain.CATEGORY),
    ]);

    const parsedDateInit = stringToDate(dateInit);

    if (!parsedDateInit || Number.isNaN(parsedDateInit.getTime())) {
      throw new BadRequestException('La fecha de inicio no es válida.');
    }

    if (isDateBeforeToday(parsedDateInit)) {
      throw new BadRequestException(
        'La fecha de inicio no puede ser anterior al día actual.',
      );
    }

    const latest = await this.championshipRepository.findOne({
      where: {
        name: { value: name },
        management,
        category: { value: category },
        gender,
        audState: State.ACTIVE,
      },
      order: { version: 'DESC' },
    });

    const championship = this.championshipRepository.create({
      ...rest,
      name: nameParameter,
      management,
      category: categoryParameter,
      dateEnd: dateFinish ? stringToDate(dateFinish) : null,
      gender,
      version: (latest?.version ?? 0) + 1,
      dateInit: parsedDateInit,
    });

    const saved = await this.championshipRepository.save(championship);

    return ChampionshipMapper.championshipToResponse(saved);
  }

  async findAll(
    filterDTO: FilterChampionshipDto,
  ): Promise<ChampionshipResponse[]> {
    const { category, management, state, name } = filterDTO;

    const query = this.championshipRepository
      .createQueryBuilder('championship')
      .leftJoinAndSelect('championship.name', 'parameterName')
      .leftJoinAndSelect('championship.category', 'parameterCategory')
      .where('championship.audState = :audState', {
        audState: State.ACTIVE,
      });

    if (name)
      query.andWhere('championship.name = :name', { name: { value: name } });
    if (management)
      query.andWhere('championship.management = :management', { management });
    if (category)
      query.andWhere('championship.category = :category', {
        category: { value: category },
      });
    if (state) query.andWhere('championship.state = :state', { state });

    const championships = await query.getMany();

    return ChampionshipMapper.ChampionshipListToResponse(championships);
  }

  async findOne(id: number): Promise<ChampionshipResponse> {
    const championship = await this.championshipRepository.findOneBy({
      id,
      audState: State.ACTIVE,
    });
    if (!championship) {
      throw new NotFoundException(`Championship with id ${id} not found`);
    }
    return ChampionshipMapper.championshipToResponse(championship);
  }

  async update(
    id: number,
    updateChampionshipDto: UpdateChampionshipDto,
  ): Promise<ChampionshipResponse> {
    const championship = await this.championshipRepository.findOne({
      where: { id, audState: State.ACTIVE },
      relations: {
        name: true,
        category: true,
      },
    });

    if (!championship) {
      throw new NotFoundException('El campeonato no existe.');
    }

    if (championship.state !== ChampionshipState.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden editar campeonatos en borrador.',
      );
    }

    const published = await this.generationRepository.exists({
      where: {
        stage: {
          championship: { id },
        },
        status: FixtureGenerationStatus.PUBLISHED,
      },
    });

    if (published) {
      throw new BadRequestException(
        'El campeonato ya tiene un fixture publicado. Revisa el calendario antes de cambiar su configuración.',
      );
    }

    const minTeams = updateChampionshipDto.minTeams ?? championship.minTeams;
    const maxTeams = updateChampionshipDto.maxTeams ?? championship.maxTeams;

    if (maxTeams != null && maxTeams < minTeams) {
      throw new BadRequestException(
        'El máximo de equipos debe ser mayor o igual al mínimo.',
      );
    }

    const dateInit =
      updateChampionshipDto.dateInit != null
        ? stringToDate(updateChampionshipDto.dateInit)
        : championship.dateInit;

    const dateEnd =
      updateChampionshipDto.dateFinish != null
        ? stringToDate(updateChampionshipDto.dateFinish)
        : championship.dateEnd;

    if (!dateInit || Number.isNaN(dateInit.getTime())) {
      throw new BadRequestException('La fecha de inicio es inválida.');
    }

    if (dateEnd && Number.isNaN(dateEnd.getTime())) {
      throw new BadRequestException('La fecha de fin es inválida.');
    }

    if (updateChampionshipDto.dateInit != null && isDateBeforeToday(dateInit)) {
      throw new BadRequestException(
        'La fecha de inicio no puede ser anterior al día actual.',
      );
    }

    if (dateEnd && isDateBefore(dateEnd, dateInit)) {
      throw new BadRequestException(
        'La fecha de fin debe ser igual o posterior al inicio.',
      );
    }

    championship.minTeams = minTeams;
    championship.maxTeams = maxTeams;
    championship.dateInit = dateInit;
    championship.dateEnd = dateEnd;
    championship.timezone =
      updateChampionshipDto.timezone ?? championship.timezone;

    const saved = await this.championshipRepository.save(championship);

    return ChampionshipMapper.championshipToResponse(saved);
  }

  remove(id: number) {
    return `This action removes a #${id} championship`;
  }
}
