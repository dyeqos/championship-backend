import { isValid } from 'date-fns';
import { TZDate } from '@date-fns/tz';

export function createLocalDateTime(
  date: string,
  time: string,
  timezone = 'America/La_Paz',
): Date {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeParts = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time);

  if (!dateParts || !timeParts) {
    throw new Error('Formato de fecha u hora inválido.');
  }

  if (!isValidTimezone(timezone)) {
    throw new Error(`Zona horaria inválida: ${timezone}`);
  }

  const [, year, month, day] = dateParts;
  const [, hour, minute, second = '0'] = timeParts;

  const local = new TZDate(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
    timezone,
  );

  if (
    !isValid(local) ||
    local.getFullYear() !== Number(year) ||
    local.getMonth() !== Number(month) - 1 ||
    local.getDate() !== Number(day) ||
    local.getHours() !== Number(hour) ||
    local.getMinutes() !== Number(minute) ||
    local.getSeconds() !== Number(second)
  ) {
    throw new Error('Fecha u hora inválida.');
  }

  return new Date(local.getTime());
}

export function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat('es', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}
