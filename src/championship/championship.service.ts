import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isDateBefore, stringToDate } from 'src/common/tools/utils/date.util';
import { Championship } from './entities/championship.orm-entity';
import { ChampionshipMapper } from './mappers/championship.mapper';
import { CreateChampionshipDto } from './dto/create-championship.dto';
import { UpdateChampionshipDto } from './dto/update-championship.dto';
import { FilterChampionshipDto } from './dto/filter-championship.dto';
import { State } from 'src/common/enums/state.enum';
import { ChampionshipResponse } from './interfaces/championship-response.interface';

@Injectable()
export class ChampionshipService {
  constructor(
    @InjectRepository(Championship)
    private readonly championshipRepository: Repository<Championship>,
  ) {}

  async create(
    createChampionshipDto: CreateChampionshipDto,
  ): Promise<ChampionshipResponse> {
    // validar si ya esta registrado el torneo
    const { name, management, category, gender, dateInit, ...rest } =
      createChampionshipDto;

    const parsedDateInit = stringToDate(dateInit);

    if (!parsedDateInit || Number.isNaN(parsedDateInit.getTime())) {
      throw new BadRequestException('La fecha de inicio no es válida.');
    }

    if (isDateBefore(parsedDateInit, new Date())) {
      throw new BadRequestException(
        `La fecha ${dateInit} es anterior a la fecha actual. Por favor, proporcione una fecha válida.`,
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
      name: { value: name },
      management,
      category: { value: category },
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

  update(id: number, updateChampionshipDto: UpdateChampionshipDto) {
    return `This action updates a #${id} ${updateChampionshipDto.category} championship`;
  }

  remove(id: number) {
    return `This action removes a #${id} championship`;
  }
}
