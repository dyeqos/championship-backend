import {
  differenceInMilliseconds,
  differenceInYears,
  endOfDay,
  format,
  isAfter,
  isBefore,
  isEqual,
  isValid,
  parseISO,
  startOfDay,
} from 'date-fns';
import { TZDate, tz } from '@date-fns/tz';
import { DATE_FORMAT } from 'src/common/constants/format.constant';

type DateInput = Date | string;

const toDate = (value: DateInput): Date => {
  if (value instanceof Date) {
    return value;
  }
  const date = parseISO(value);
  if (!isValid(date)) {
    throw new Error(`Fecha inválida: ${value}`);
  }

  return date;
};

export const getAge = (birthDate?: DateInput | null): number | null => {
  if (!birthDate) return null;
  return differenceInYears(new Date(), toDate(birthDate));
};

export const isDateAfter = (date1: DateInput, date2: DateInput): boolean => {
  return isAfter(toDate(date1), toDate(date2));
};

export const isDateBefore = (date1: DateInput, date2: DateInput): boolean => {
  return isBefore(toDate(date1), toDate(date2));
};

export const isDateBeforeDay = (
  date1: DateInput,
  date2: DateInput,
): boolean => {
  return isBefore(startOfDay(toDate(date1)), startOfDay(toDate(date2)));
};

export const isDateBeforeToday = (date: DateInput): boolean => {
  return isDateBeforeDay(date, new Date());
};

export const isSameDate = (date1: DateInput, date2: DateInput): boolean => {
  return isEqual(toDate(date1), toDate(date2));
};

export const isDateBetween = (
  date: DateInput,
  start: DateInput,
  end: DateInput,
): boolean => {
  const d = toDate(date);

  return !isBefore(d, toDate(start)) && !isAfter(d, toDate(end));
};

export const dateToString = (
  value?: Date | null | string,
  timezone?: string,
): string | null => {
  if (!value) return null;
  if (typeof value === 'string') return value;

  return timezone
    ? format(value, DATE_FORMAT, { in: tz(timezone) })
    : format(value, DATE_FORMAT);
};

export const stringToDate = (
  value: string | null,
  timezone?: string,
): Date | null => {
  if (!value) return null;

  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!timezone || !parts) {
    return toDate(value);
  }

  const [, year, month, day] = parts;

  const date = new TZDate(
    Number(year),
    Number(month) - 1,
    Number(day),
    0,
    0,
    0,
    timezone,
  );

  if (
    !isValid(date) ||
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    throw new Error('Fecha o zona horaria inválida.');
  }

  return new Date(date.getTime());
};

export const isBeforeOrEqual = (date1: DateInput, date2: DateInput): boolean =>
  !isAfter(toDate(date1), toDate(date2));

export const isAfterOrEqual = (date1: DateInput, date2: DateInput): boolean =>
  !isBefore(toDate(date1), toDate(date2));

export const getElapsedPercentage = (
  startDate: DateInput,
  endDate?: DateInput | null,
  timezone?: string,
): number => {
  if (!endDate) return 0;

  const start =
    typeof startDate === 'string' && timezone
      ? (stringToDate(startDate, timezone) ?? toDate(startDate))
      : toDate(startDate);

  const endInput =
    typeof endDate === 'string' && timezone
      ? (stringToDate(endDate, timezone) ?? toDate(endDate))
      : toDate(endDate);

  const end = timezone
    ? endOfDay(endInput, { in: tz(timezone) })
    : endOfDay(endInput);

  const now = new Date();

  if (now >= end) return 100;
  if (now <= start) return 0;

  const totalMs = differenceInMilliseconds(end, start);

  if (totalMs <= 0) return 0;

  const elapsedMs = differenceInMilliseconds(now, start);

  return Math.round((elapsedMs / totalMs) * 100);
};
