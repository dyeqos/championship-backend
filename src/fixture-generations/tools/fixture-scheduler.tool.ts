import { addMinutes, isAfter, isBefore, format } from 'date-fns';
import { tz } from '@date-fns/tz';

import { createLocalDateTime } from './fixture-date.tool';
import { RoundRobinMatch } from './round-robin.tool';

export interface ScheduleWindow {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface SchedulerOptions {
  startDate: string;
  endDate: string;
  timezone: string;
  windows: ScheduleWindow[];
  venueParameterValues: number[];
  durationMinutes: number;
  slotBufferMinutes: number;
  minTeamRestMinutes: number;
  maxMatchesPerDay: number;
}

export interface ScheduledMatch extends RoundRobinMatch {
  venueParameterValue: number;
  scheduledStart: Date;
  scheduledEnd: Date;
}

export interface BusyMatch {
  venueParameterValue: number;
  homeTeamId: number;
  awayTeamId: number;
  scheduledStart: Date;
  scheduledEnd: Date;
}

export function scheduleMatches(
  matches: RoundRobinMatch[],
  options: SchedulerOptions,
  busyMatches: BusyMatch[] = [],
): ScheduledMatch[] {
  const {
    startDate,
    endDate,
    timezone,
    windows,
    venueParameterValues,
    durationMinutes,
    slotBufferMinutes,
    minTeamRestMinutes,
    maxMatchesPerDay,
  } = options;

  if (!windows.length || !venueParameterValues.length) {
    throw new Error('Faltan horarios o canchas disponibles.');
  }

  if (
    durationMinutes <= 0 ||
    slotBufferMinutes < 0 ||
    minTeamRestMinutes < 0 ||
    !Number.isInteger(maxMatchesPerDay) ||
    maxMatchesPerDay < 1
  ) {
    throw new Error('La configuración de horarios es inválida.');
  }

  const start = createLocalDateTime(startDate, '00:00', timezone);
  const end = createLocalDateTime(endDate, '23:59', timezone);

  if (isAfter(start, end)) {
    throw new Error('El rango de fechas es inválido.');
  }

  const zone = tz(timezone);

  const localDay = (date: Date) => format(date, 'yyyy-MM-dd', { in: zone });

  const occupied: BusyMatch[] = [...busyMatches];
  const scheduled: ScheduledMatch[] = [];

  // Recorremos fechas del calendario local.
  let day = startDate;
  let previousRound = 0;
  let roundNotBefore = start;

  const ordered = [...matches].sort(
    (a, b) => a.round - b.round || a.matchNumber - b.matchNumber,
  );

  for (const match of ordered) {
    if (match.round !== previousRound) {
      if (scheduled.length) {
        roundNotBefore = new Date(
          Math.max(...scheduled.map((m) => m.scheduledEnd.getTime())),
        );
      }

      previousRound = match.round;
    }

    day = format(roundNotBefore, 'yyyy-MM-dd', {
      in: zone,
    });

    let assigned: ScheduledMatch | undefined;

    while (day <= endDate && !assigned) {
      // Día ISO de la semana, de lunes 1 a domingo 7.
      const calendarDate = new Date(`${day}T12:00:00Z`);
      const weekday = calendarDate.getUTCDay() || 7;

      const dayWindows = windows
        .filter((w) => w.dayOfWeek === weekday)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

      for (const window of dayWindows) {
        const windowStart = createLocalDateTime(
          day,
          window.startTime,
          timezone,
        );
        const windowEnd = createLocalDateTime(day, window.endTime, timezone);

        for (
          let candidate = windowStart;
          !isAfter(addMinutes(candidate, durationMinutes), windowEnd);
          candidate = addMinutes(candidate, 1)
        ) {
          if (isBefore(candidate, roundNotBefore)) {
            continue;
          }

          const candidateEnd = addMinutes(candidate, durationMinutes);

          const teamIds = [match.homeTeamId, match.awayTeamId];

          const teamUnavailable = teamIds.some((teamId) => {
            const teamMatches = occupied.filter(
              (m) => m.homeTeamId === teamId || m.awayTeamId === teamId,
            );

            const dailyCount = teamMatches.filter(
              (m) => localDay(m.scheduledStart) === day,
            ).length;

            if (dailyCount >= maxMatchesPerDay) {
              return true;
            }

            return teamMatches.some(
              (m) =>
                isBefore(
                  candidate,
                  addMinutes(m.scheduledEnd, minTeamRestMinutes),
                ) &&
                isAfter(
                  addMinutes(candidateEnd, minTeamRestMinutes),
                  m.scheduledStart,
                ),
            );
          });

          if (teamUnavailable) continue;

          for (const venueValue of venueParameterValues) {
            const venueUnavailable = occupied.some(
              (m) =>
                m.venueParameterValue === venueValue &&
                isBefore(
                  candidate,
                  addMinutes(m.scheduledEnd, slotBufferMinutes),
                ) &&
                isAfter(
                  addMinutes(candidateEnd, slotBufferMinutes),
                  m.scheduledStart,
                ),
            );

            if (venueUnavailable) continue;

            assigned = {
              ...match,
              venueParameterValue: venueValue,
              scheduledStart: candidate,
              scheduledEnd: candidateEnd,
            };

            break;
          }

          if (assigned) break;
        }

        if (assigned) break;
      }

      // Avanzar una fecha de calendario.
      calendarDate.setUTCDate(calendarDate.getUTCDate() + 1);
      day = calendarDate.toISOString().slice(0, 10);
    }

    if (!assigned) {
      throw new Error(
        `No hay espacio disponible para el partido ${match.matchNumber} hasta ${endDate}.`,
      );
    }

    scheduled.push(assigned);
    occupied.push(assigned);
  }

  return scheduled;
}
