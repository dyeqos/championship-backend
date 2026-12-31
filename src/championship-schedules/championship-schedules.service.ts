import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChampionshipSchedule } from './entities/championship-schedule.entity';
import { Championship } from 'src/championship/entities/championship.orm-entity';
import { State } from 'src/common/enums/state.enum';
import { CreateChampionshipScheduleDto } from './dto/create-championship-schedule.dto';
import { UpdateChampionshipScheduleDto } from './dto/update-championship-schedule.dto';

@Injectable()
export class ChampionshipSchedulesService {
  constructor(
    @InjectRepository(ChampionshipSchedule)
    private readonly scheduleRepository: Repository<ChampionshipSchedule>,

    @InjectRepository(Championship)
    private readonly championshipRepository: Repository<Championship>,
  ) {}

  async create(
    championshipId: number,
    createChampionshipScheduleDto: CreateChampionshipScheduleDto,
  ) {
    if (
      createChampionshipScheduleDto.startTime >=
      createChampionshipScheduleDto.endTime
    ) {
      throw new BadRequestException('Start time must be less than end time');
    }

    const championship = await this.championshipRepository.findOne({
      where: { id: championshipId, audState: State.ACTIVE },
    });
    if (!championship) {
      throw new NotFoundException('El campeonato no existe.');
    }
    const isActive = createChampionshipScheduleDto.isActive ?? true;

    if (isActive) {
      const overlappingSchedule = await this.scheduleRepository
        .createQueryBuilder('schedule')
        .innerJoin('schedule.championship', 'championship')
        .where('championship.id = :championshipId', { championshipId })
        .andWhere('schedule.dayOfWeek = :dayOfWeek', {
          dayOfWeek: createChampionshipScheduleDto.dayOfWeek,
        })
        .andWhere('schedule.isActive = true')
        .andWhere('schedule.audState = :audState', {
          audState: State.ACTIVE,
        })
        .andWhere('schedule.startTime < :endTime', {
          endTime: createChampionshipScheduleDto.endTime,
        })
        .andWhere('schedule.endTime > :startTime', {
          startTime: createChampionshipScheduleDto.startTime,
        })
        .getOne();

      if (overlappingSchedule) {
        throw new ConflictException(
          'La franja se cruza con otro horario activo de ese día.',
        );
      }
    }
    const schedule = this.scheduleRepository.create({
      championship,
      dayOfWeek: createChampionshipScheduleDto.dayOfWeek,
      startTime: createChampionshipScheduleDto.startTime,
      endTime: createChampionshipScheduleDto.endTime,
      isActive,
      audState: State.ACTIVE,
    });

    return this.scheduleRepository.save(schedule);
  }

  findAll() {
    return `This action returns all championshipSchedules`;
  }

  findOne(id: number) {
    return `This action returns a #${id} championshipSchedule`;
  }

  async update(
    id: number,
    updateChampionshipScheduleDto: UpdateChampionshipScheduleDto,
  ) {
    const schedule = await this.scheduleRepository.findOne({
      where: { id, audState: State.ACTIVE },
      relations: { championship: true },
    });
    if (!schedule) {
      throw new NotFoundException('La franja horaria no existe.');
    }
    const dayOfWeek =
      updateChampionshipScheduleDto.dayOfWeek ?? schedule.dayOfWeek;
    const startTime =
      updateChampionshipScheduleDto.startTime ?? schedule.startTime.slice(0, 5);
    const endTime =
      updateChampionshipScheduleDto.endTime ?? schedule.endTime.slice(0, 5);
    const isActive =
      updateChampionshipScheduleDto.isActive ?? schedule.isActive;

    if (startTime >= endTime) {
      throw new BadRequestException(
        'La hora de inicio debe ser anterior a la hora de fin.',
      );
    }

    if (isActive) {
      const overlap = await this.scheduleRepository
        .createQueryBuilder('other')
        .innerJoin('other.championship', 'championship')
        .where('championship.id = :championshipId', {
          championshipId: schedule.championship.id,
        })
        .andWhere('other.id != :id', { id })
        .andWhere('other.dayOfWeek = :dayOfWeek', { dayOfWeek })
        .andWhere('other.isActive = true')
        .andWhere('other.audState = :audState', {
          audState: State.ACTIVE,
        })
        .andWhere('other.startTime < :endTime', { endTime })
        .andWhere('other.endTime > :startTime', { startTime })
        .getOne();

      if (overlap) {
        throw new ConflictException(
          'La franja se cruza con otro horario activo de ese día.',
        );
      }
    }

    schedule.dayOfWeek = dayOfWeek;
    schedule.startTime = startTime;
    schedule.endTime = endTime;
    schedule.isActive = isActive;

    return this.scheduleRepository.save(schedule);
  }

  async deactivate(id: number): Promise<ChampionshipSchedule> {
    const schedule = await this.scheduleRepository.findOneBy({
      id,
      audState: State.ACTIVE,
    });

    if (!schedule) {
      throw new NotFoundException('La franja horaria no existe.');
    }

    schedule.isActive = false;

    return this.scheduleRepository.save(schedule);
  }

  remove(id: number) {
    return `This action removes a #${id} championshipSchedule`;
  }

  async findByChampionship(championshipId: number) {
    return this.scheduleRepository.find({
      where: {
        championship: { id: championshipId },
        audState: State.ACTIVE,
      },
      order: {
        dayOfWeek: 'ASC',
        startTime: 'ASC',
      },
    });
  }
}
