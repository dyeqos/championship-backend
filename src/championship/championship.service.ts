import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import {
  isDateBefore,
  stringToDate,
  isDateBeforeToday,
  dateToString,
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

    const timezone = createChampionshipDto.timezone ?? 'America/La_Paz';

    const parsedDateInit = stringToDate(dateInit, timezone);

    const parsedDateEnd = stringToDate(dateFinish ?? null, timezone);

    if (!parsedDateInit || Number.isNaN(parsedDateInit.getTime())) {
      throw new BadRequestException('La fecha de inicio no es válida.');
    }

    if (
      dateToString(parsedDateInit, timezone)! <
      dateToString(new Date(), timezone)!
    ) {
      throw new BadRequestException(
        'La fecha de inicio no puede ser anterior al día actual.',
      );
    }

    const latest = await this.championshipRepository.findOne({
      where: {
        name: { value: name },
        category: { value: category },
        gender,
        management,
      },
      order: { version: 'DESC' },
    });

    const championship = this.championshipRepository.create({
      ...rest,
      state: ChampionshipState.DRAFT,
      name: nameParameter,
      management,
      category: categoryParameter,
      dateEnd: parsedDateEnd,
      timezone,
      gender,
      version: (latest?.version ?? 0) + 1,
      dateInit: parsedDateInit,
    });

    try {
      const saved = await this.championshipRepository.save(championship);

      return ChampionshipMapper.championshipToResponse(saved);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Otra solicitud creó esa versión. Intenta nuevamente.',
        );
      }

      throw error;
    }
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
    dto: UpdateChampionshipDto,
  ): Promise<ChampionshipResponse> {
    try {
      return await this.championshipRepository.manager.transaction(
        async (manager) => {
          const championshipRepo = manager.getRepository(Championship);
          const generationRepo = manager.getRepository(FixtureGeneration);

          const locked = await championshipRepo.findOne({
            where: { id, audState: State.ACTIVE },
            lock: { mode: 'pessimistic_write' },
          });

          if (!locked) {
            throw new NotFoundException('El campeonato no existe.');
          }

          const championship = await championshipRepo.findOneOrFail({
            where: { id },
            relations: {
              name: true,
              category: true,
            },
          });

          if (championship.state !== ChampionshipState.DRAFT) {
            throw new BadRequestException(
              'Solo se pueden editar campeonatos en borrador.',
            );
          }

          const published = await generationRepo.exists({
            where: {
              stage: { championship: { id } },
              status: FixtureGenerationStatus.PUBLISHED,
            },
          });

          if (published) {
            throw new ConflictException(
              'El campeonato tiene un fixture publicado. Retira su publicación antes de editarlo.',
            );
          }

          const nameValue = dto.name ?? championship.name.value;
          const categoryValue = dto.category ?? championship.category.value;
          const gender = dto.gender ?? championship.gender;
          const management = dto.management ?? championship.management;

          const [name, category] = await Promise.all([
            this.parametersService.getValidParameter(
              nameValue,
              ParamDomain.CHAMPIONSHIP,
            ),
            this.parametersService.getValidParameter(
              categoryValue,
              ParamDomain.CATEGORY,
            ),
          ]);

          const minTeams = dto.minTeams ?? championship.minTeams;
          const maxTeams = dto.maxTeams ?? championship.maxTeams;

          if (maxTeams != null && maxTeams < minTeams) {
            throw new BadRequestException(
              'El máximo de equipos debe ser mayor o igual al mínimo.',
            );
          }

          const timezone = dto.timezone ?? championship.timezone;

          const timezoneChanged = timezone !== championship.timezone;

          const dateInit =
            dto.dateInit != null
              ? stringToDate(dto.dateInit, timezone)
              : timezoneChanged
                ? stringToDate(
                    dateToString(championship.dateInit, championship.timezone),
                    timezone,
                  )
                : championship.dateInit;

          const dateEnd =
            dto.dateFinish != null
              ? stringToDate(dto.dateFinish, timezone)
              : timezoneChanged
                ? stringToDate(
                    dateToString(championship.dateEnd, championship.timezone),
                    timezone,
                  )
                : championship.dateEnd;

          if (!dateInit) {
            throw new BadRequestException('La fecha de inicio es inválida.');
          }

          if (
            dto.dateInit != null &&
            dateToString(dateInit, timezone)! <
              dateToString(new Date(), timezone)!
          ) {
            throw new BadRequestException(
              'La fecha de inicio no puede ser anterior al día actual.',
            );
          }

          if (dateEnd && isDateBefore(dateEnd, dateInit)) {
            throw new BadRequestException(
              'La fecha de fin debe ser igual o posterior al inicio.',
            );
          }

          const identityChanged =
            nameValue !== championship.name.value ||
            categoryValue !== championship.category.value ||
            gender !== championship.gender ||
            management !== championship.management;

          if (identityChanged) {
            const latest = await championshipRepo.findOne({
              where: {
                name: { value: nameValue },
                category: { value: categoryValue },
                gender,
                management,
              },
              order: { version: 'DESC' },
            });

            championship.version = (latest?.version ?? 0) + 1;
          }

          championship.name = name;
          championship.category = category;
          championship.gender = gender;
          championship.management = management;
          championship.minTeams = minTeams;
          championship.maxTeams = maxTeams;
          championship.dateInit = dateInit;
          championship.dateEnd = dateEnd;
          championship.timezone = timezone;

          // Los sorteos anteriores conservan su historial.
          await generationRepo
            .createQueryBuilder()
            .update(FixtureGeneration)
            .set({ status: FixtureGenerationStatus.SUPERSEDED })
            .where(
              `stage_id IN (
              SELECT id FROM championship_stages
              WHERE championship_id = :id
            )`,
              { id },
            )
            .andWhere('status = :status', {
              status: FixtureGenerationStatus.DRAFT,
            })
            .execute();

          const saved = await championshipRepo.save(championship);

          return ChampionshipMapper.championshipToResponse(saved);
        },
      );
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'La versión ya está ocupada. Vuelve a intentar la edición.',
        );
      }

      throw error;
    }
  }

  remove(id: number) {
    return `This action removes a #${id} championship`;
  }
}
