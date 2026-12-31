import { randomBytes } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { generateRoundRobin } from './tools/round-robin.tool';
import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { Parameter } from 'src/parameters/entities/parameter.orm-entity';
import { Team } from 'src/team/entities/team.orm-entity';
import { FixtureGeneration } from './entities/fixture-generation.entity';
import { Match } from 'src/matches/entities/match.entity';
import { ChampionshipSchedule } from 'src/championship-schedules/entities/championship-schedule.entity';

import { State } from 'src/common/enums/state.enum';
import { ChampionshipState } from 'src/championship/enums/championshipState.enum';
import { StageType } from 'src/championship-stages/enums/stage-type.enum';
import { TeamState } from 'src/team/enums/team-state.enum';
import { FixtureGenerationStatus } from './enums/fixture-generation-status.enum';

import { scheduleMatches, BusyMatch } from './tools/fixture-scheduler.tool';

import { getMatchDurationMinutes } from './tools/fixture-duration.tool';
import { CreateFixtureGenerationDto } from './dto/create-fixture-generation.dto';
import { UpdateFixtureGenerationDto } from './dto/update-fixture-generation.dto';
import { dateToString } from 'src/common/tools/utils/date.util';

@Injectable()
export class FixtureGenerationsService {
  constructor(private readonly dataSource: DataSource) {}

  async create(dto: CreateFixtureGenerationDto) {
    return this.dataSource.transaction(async (manager) => {
      const stageRepo = manager.getRepository(ChampionshipStage);
      const teamRepo = manager.getRepository(Team);
      const generationRepo = manager.getRepository(FixtureGeneration);
      const matchRepo = manager.getRepository(Match);

      // Bloquea la fase durante esta generación.
      const lockedStage = await stageRepo.findOne({
        where: {
          id: dto.stageId,
          audState: State.ACTIVE,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!lockedStage) {
        throw new NotFoundException('La fase no existe.');
      }

      const stage = await stageRepo.findOneOrFail({
        where: { id: lockedStage.id },
        relations: {
          championship: {
            name: true,
          },
        },
      });

      const venueParameterValue = stage.championship.name.value;

      if (stage.championship.state !== ChampionshipState.DRAFT) {
        throw new BadRequestException('El campeonato debe estar en borrador.');
      }

      if (stage.type !== StageType.LEAGUE) {
        throw new BadRequestException(
          'Por ahora solo se permite generar fases de liga.',
        );
      }
      const championshipStart = dateToString(
        stage.championship.dateInit,
        stage.championship.timezone,
      );

      const championshipEnd = dateToString(
        stage.championship.dateEnd,
        stage.championship.timezone,
      );

      if (!championshipStart) {
        throw new BadRequestException(
          'El campeonato no tiene fecha de inicio válida.',
        );
      }

      if (dto.startDate > dto.endDate) {
        throw new BadRequestException(
          'La fecha final del fixture debe ser igual o posterior a la inicial.',
        );
      }

      if (dto.startDate < championshipStart) {
        throw new BadRequestException(
          `El fixture no puede iniciar antes del ${championshipStart}.`,
        );
      }

      if (championshipEnd && dto.endDate > championshipEnd) {
        throw new BadRequestException(
          `El fixture no puede finalizar después del ${championshipEnd}.`,
        );
      }

      const teams = await teamRepo.find({
        where: {
          championship: { id: stage.championship.id },
          state: TeamState.ACTIVE,
          audState: State.ACTIVE,
        },
        order: { id: 'ASC' },
      });

      if (teams.length < 2) {
        throw new BadRequestException(
          'Se necesitan al menos dos equipos activos.',
        );
      }

      if (teams.length < stage.championship.minTeams) {
        throw new BadRequestException(
          'No se alcanzó el mínimo de equipos del campeonato.',
        );
      }

      if (
        stage.championship.maxTeams != null &&
        teams.length > stage.championship.maxTeams
      ) {
        throw new BadRequestException(
          'Se superó el máximo de equipos del campeonato.',
        );
      }

      if (
        stage.expectedTeamCount != null &&
        teams.length !== stage.expectedTeamCount
      ) {
        throw new BadRequestException(
          'La cantidad de equipos no coincide con la esperada en la fase.',
        );
      }

      const teamIds = teams.map((team) => team.id);
      const seed = dto.seed ?? randomBytes(32).toString('hex');

      const pairings = generateRoundRobin(
        teamIds,
        seed,
        stage.roundsPerOpponent,
      );

      const scheduleRepo = manager.getRepository(ChampionshipSchedule);

      const schedules = await scheduleRepo.find({
        where: {
          championship: { id: stage.championship.id },
          isActive: true,
          audState: State.ACTIVE,
        },
        order: {
          dayOfWeek: 'ASC',
          startTime: 'ASC',
          endTime: 'ASC',
        },
      });

      if (!schedules.length) {
        throw new BadRequestException(
          'El campeonato no tiene horarios disponibles.',
        );
      }

      const existingMatches = await matchRepo
        .createQueryBuilder('match')
        .innerJoin('match.stage', 'stage')
        .innerJoin('stage.championship', 'championship')
        .leftJoinAndSelect('match.homeTeam', 'home')
        .leftJoinAndSelect('match.awayTeam', 'away')
        .leftJoin('match.fixtureGeneration', 'generation')
        .where('championship.name = :venueParameterValue', {
          venueParameterValue,
        })
        .andWhere('match.audState = :active', {
          active: State.ACTIVE,
        })
        .andWhere('match.scheduledStart IS NOT NULL')
        .andWhere('match.scheduledEnd IS NOT NULL')
        .andWhere('(generation.id IS NULL OR generation.status = :published)', {
          published: FixtureGenerationStatus.PUBLISHED,
        })
        .getMany();

      const busyMatches: BusyMatch[] = existingMatches.map((m) => ({
        venueParameterValue,
        homeTeamId: m.homeTeam?.id ?? 0,
        awayTeamId: m.awayTeam?.id ?? 0,
        scheduledStart: m.scheduledStart!,
        scheduledEnd: m.scheduledEnd!,
      }));
      const durationMinutes = getMatchDurationMinutes(stage);

      const effectiveTeamRestMinutes = Math.max(
        stage.minTeamRestMinutes,
        durationMinutes * stage.minMatchesBetweenTeamMatches,
      );
      let scheduled: ReturnType<typeof scheduleMatches>;

      try {
        scheduled = scheduleMatches(
          pairings,
          {
            startDate: dto.startDate,
            endDate: dto.endDate,
            timezone: stage.championship.timezone,

            windows: schedules.map((s) => ({
              dayOfWeek: s.dayOfWeek,
              startTime: s.startTime,
              endTime: s.endTime,
            })),

            venueParameterValues: [venueParameterValue],

            durationMinutes,
            slotBufferMinutes: stage.slotBufferMinutes,
            minTeamRestMinutes: effectiveTeamRestMinutes,
            maxMatchesPerDay: stage.championship.maxMatchesPerDay,
          },
          busyMatches,
        );
      } catch (error) {
        throw new BadRequestException(
          error instanceof Error
            ? error.message
            : 'No se pudo asignar el calendario.',
        );
      }

      const previous = await generationRepo.findOne({
        where: { stage: { id: stage.id } },
        order: { generationNumber: 'DESC' },
      });

      const generation = generationRepo.create({
        stage,
        generationNumber: (previous?.generationNumber ?? 0) + 1,
        seed,
        algorithmVersion: 'round-robin-v1',
        status: FixtureGenerationStatus.DRAFT,
        inputSnapshot: {
          teamIds,
          roundsPerOpponent: stage.roundsPerOpponent,
          matchPeriods: stage.matchPeriods,
          periodMinutes: stage.periodMinutes,
          halftimeMinutes: stage.halftimeMinutes,
          slotBufferMinutes: stage.slotBufferMinutes,
          minTeamRestMinutes: stage.minTeamRestMinutes,
          minMatchesBetweenTeamMatches: stage.minMatchesBetweenTeamMatches,

          startDate: dto.startDate,
          endDate: dto.endDate,
          timezone: stage.championship.timezone,
          maxMatchesPerDay: stage.championship.maxMatchesPerDay,

          windows: schedules.map((s) => ({
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
          })),

          venueParameterValue,
        },
      });

      const savedGeneration = await generationRepo.save(generation);

      const matches = matchRepo.create(
        scheduled.map((match) => ({
          stage,
          fixtureGeneration: savedGeneration,
          matchNumber: match.matchNumber,
          roundNumber: match.round,
          legNumber: 1,
          homeTeam: { id: match.homeTeamId },
          awayTeam: { id: match.awayTeamId },
          scheduledStart: match.scheduledStart,
          scheduledEnd: match.scheduledEnd,
        })),
      );

      await matchRepo.save(matches);

      return {
        generationId: savedGeneration.id,
        generationNumber: savedGeneration.generationNumber,
        stageId: stage.id,
        seed,
        status: savedGeneration.status,
        totalTeams: teams.length,
        totalMatches: matches.length,
      };
    });
  }

  findAll() {
    return `This action returns all fixtureGenerations`;
  }

  async findOne(id: number) {
    const generationRepo = this.dataSource.getRepository(FixtureGeneration);

    const matchRepo = this.dataSource.getRepository(Match);

    const generation = await generationRepo.findOne({
      where: { id },
      relations: {
        stage: {
          championship: {
            name: true,
            category: true,
          },
        },
      },
    });

    if (!generation) {
      throw new NotFoundException('El fixture no existe.');
    }

    const matches = await matchRepo.find({
      where: {
        fixtureGeneration: { id },
        audState: State.ACTIVE,
      },
      relations: {
        homeTeam: true,
        awayTeam: true,
      },
      order: {
        roundNumber: 'ASC',
        scheduledStart: 'ASC',
        matchNumber: 'ASC',
      },
    });

    return {
      id: generation.id,
      generationNumber: generation.generationNumber,
      status: generation.status,
      seed: generation.seed,
      publishedAt: generation.publishedAt,
      stage: generation.stage,
      totalMatches: matches.length,
      matches,
    };
  }

  update(id: number, updateFixtureGenerationDto: UpdateFixtureGenerationDto) {
    return `This action updates a #${id} fixtureGeneration`;
  }

  remove(id: number) {
    return `This action removes a #${id} fixtureGeneration`;
  }

  async publish(id: number) {
    return this.dataSource.transaction(async (manager) => {
      const generationRepo = manager.getRepository(FixtureGeneration);
      const stageRepo = manager.getRepository(ChampionshipStage);
      const parameterRepo = manager.getRepository(Parameter);
      const matchRepo = manager.getRepository(Match);

      const initial = await generationRepo.findOne({
        where: { id },
        relations: { stage: { championship: { name: true } } },
      });

      if (!initial) {
        throw new NotFoundException('El fixture no existe.');
      }

      // Serializa publicaciones de la misma fase.
      await stageRepo.findOneOrFail({
        where: { id: initial.stage.id },
        lock: { mode: 'pessimistic_write' },
      });

      // Serializa publicaciones de campeonatos de la misma cancha.
      const venueValue = initial.stage.championship.name.value;

      await parameterRepo.findOneOrFail({
        where: { value: venueValue },
        lock: { mode: 'pessimistic_write' },
      });

      const generation = await generationRepo.findOneOrFail({
        where: { id },
        relations: { stage: { championship: { name: true } } },
      });

      if (
        generation.status !== FixtureGenerationStatus.DRAFT ||
        generation.stage.championship.state !== ChampionshipState.DRAFT
      ) {
        throw new BadRequestException(
          'Solo puedes publicar un fixture en borrador de un campeonato en borrador.',
        );
      }

      if (
        generation.stage.championship.name.value !== venueValue ||
        generation.inputSnapshot.venueParameterValue !== venueValue
      ) {
        throw new ConflictException(
          'La cancha cambió o el fixture usa el modelo anterior. Regenera el fixture.',
        );
      }

      const teamRepo = manager.getRepository(Team);
      const scheduleRepo = manager.getRepository(ChampionshipSchedule);

      const stage = generation.stage;
      const championship = stage.championship;

      const teams = await teamRepo.find({
        where: {
          championship: { id: championship.id },
          state: TeamState.ACTIVE,
          audState: State.ACTIVE,
        },
        order: { id: 'ASC' },
      });

      const schedules = await scheduleRepo.find({
        where: {
          championship: { id: championship.id },
          isActive: true,
          audState: State.ACTIVE,
        },
        order: {
          dayOfWeek: 'ASC',
          startTime: 'ASC',
          endTime: 'ASC',
        },
      });

      const snapshot = generation.inputSnapshot;

      if (
        !isDeepStrictEqual(
          snapshot.teamIds,
          teams.map((team) => team.id),
        )
      ) {
        throw new ConflictException(
          'Los equipos cambiaron. Regenera el fixture.',
        );
      }

      const currentRules = {
        roundsPerOpponent: stage.roundsPerOpponent,
        matchPeriods: stage.matchPeriods,
        periodMinutes: stage.periodMinutes,
        halftimeMinutes: stage.halftimeMinutes,
        slotBufferMinutes: stage.slotBufferMinutes,
        minTeamRestMinutes: stage.minTeamRestMinutes,
        minMatchesBetweenTeamMatches: stage.minMatchesBetweenTeamMatches,
        timezone: championship.timezone,
        maxMatchesPerDay: championship.maxMatchesPerDay,
      };

      for (const [key, value] of Object.entries(currentRules)) {
        if (!isDeepStrictEqual(snapshot[key], value)) {
          throw new ConflictException(
            'Las reglas del campeonato cambiaron. Regenera el fixture.',
          );
        }
      }

      const normalizeWindows = (
        windows: {
          dayOfWeek: number;
          startTime: string;
          endTime: string;
        }[],
      ) =>
        windows
          .map((w) => ({
            dayOfWeek: w.dayOfWeek,
            startTime: w.startTime,
            endTime: w.endTime,
          }))
          .sort(
            (a, b) =>
              a.dayOfWeek - b.dayOfWeek ||
              a.startTime.localeCompare(b.startTime) ||
              a.endTime.localeCompare(b.endTime),
          );

      if (
        !Array.isArray(snapshot.windows) ||
        !isDeepStrictEqual(
          normalizeWindows(snapshot.windows),
          normalizeWindows(schedules),
        )
      ) {
        throw new ConflictException(
          'Los horarios cambiaron. Regenera el fixture.',
        );
      }

      const championshipStart = dateToString(
        championship.dateInit,
        championship.timezone,
      );

      const championshipEnd = dateToString(
        championship.dateEnd,
        championship.timezone,
      );

      if (
        !championshipStart ||
        typeof snapshot.startDate !== 'string' ||
        typeof snapshot.endDate !== 'string' ||
        snapshot.startDate < championshipStart ||
        (championshipEnd && snapshot.endDate > championshipEnd)
      ) {
        throw new ConflictException(
          'Las fechas del fixture están fuera del campeonato. Regenera el fixture.',
        );
      }

      const matches = await matchRepo.find({
        where: {
          fixtureGeneration: { id },
          audState: State.ACTIVE,
        },
      });

      if (
        !matches.length ||
        matches.some(
          (m) =>
            !m.scheduledStart ||
            !m.scheduledEnd ||
            m.scheduledEnd <= m.scheduledStart,
        )
      ) {
        throw new BadRequestException(
          'Todos los partidos deben tener un horario válido.',
        );
      }

      // Las generaciones anteriores de esta fase dejan de ser oficiales.
      await generationRepo
        .createQueryBuilder()
        .update(FixtureGeneration)
        .set({ status: FixtureGenerationStatus.SUPERSEDED })
        .where('stage_id = :stageId', { stageId: generation.stage.id })
        .andWhere('status = :status', {
          status: FixtureGenerationStatus.PUBLISHED,
        })
        .execute();

      const reservations = await matchRepo
        .createQueryBuilder('match')
        .innerJoin('match.stage', 'stage')
        .innerJoin('stage.championship', 'championship')
        .leftJoin('match.fixtureGeneration', 'generation')
        .where('championship.name = :venueValue', { venueValue })
        .andWhere('match.audState = :active', { active: State.ACTIVE })
        .andWhere('match.scheduledStart IS NOT NULL')
        .andWhere('match.scheduledEnd IS NOT NULL')
        .andWhere('(generation.id IS NULL OR generation.status = :published)', {
          published: FixtureGenerationStatus.PUBLISHED,
        })
        .getMany();

      const bufferMs = generation.stage.slotBufferMinutes * 60_000;

      for (const match of matches) {
        const conflict = reservations.some(
          (reserved) =>
            match.scheduledStart!.getTime() <
              reserved.scheduledEnd!.getTime() + bufferMs &&
            match.scheduledEnd!.getTime() + bufferMs >
              reserved.scheduledStart!.getTime(),
        );

        if (conflict) {
          throw new ConflictException(
            `La cancha ya está ocupada para el partido ${match.matchNumber}. Regenera el fixture.`,
          );
        }

        reservations.push(match);
      }

      generation.status = FixtureGenerationStatus.PUBLISHED;
      generation.publishedAt = new Date();

      await generationRepo.save(generation);

      return {
        generationId: generation.id,
        status: generation.status,
        publishedAt: generation.publishedAt,
      };
    });
  }

  async findOfficialByChampionship(championshipId: number) {
    const generationRepo = this.dataSource.getRepository(FixtureGeneration);

    const generations = await generationRepo.find({
      where: {
        stage: {
          championship: { id: championshipId },
          audState: State.ACTIVE,
        },
        status: FixtureGenerationStatus.PUBLISHED,
      },
      relations: {
        stage: true,
      },
      order: {
        stage: {
          position: 'ASC',
        },
      },
    });

    return Promise.all(
      generations.map((generation) => this.findOne(generation.id)),
    );
  }

  async findOfficialRounds(championshipId: number) {
    const fixtures = await this.findOfficialByChampionship(championshipId);

    return fixtures.map((fixture) => {
      const rounds = new Map<number | null, typeof fixture.matches>();

      for (const match of fixture.matches) {
        const roundNumber = match.roundNumber ?? null;
        const matches = rounds.get(roundNumber) ?? [];

        matches.push(match);
        rounds.set(roundNumber, matches);
      }

      return {
        generationId: fixture.id,
        stage: fixture.stage,
        status: fixture.status,
        rounds: Array.from(rounds.entries(), ([roundNumber, matches]) => ({
          roundNumber,
          matches,
        })),
      };
    });
  }
}
