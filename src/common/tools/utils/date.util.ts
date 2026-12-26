import {
  differenceInYears,
  isAfter,
  isBefore,
  isEqual,
  isValid,
  format,
  differenceInMilliseconds,
  parseISO,
  startOfDay,
} from 'date-fns';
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

export const dateToString = (value?: Date | null | string): string | null => {
  if (!value) return null;
  if (typeof value === 'string') return value;
  return format(value, DATE_FORMAT);
};

export const stringToDate = (value: string | null): Date | null => {
  if (!value) return null;
  return toDate(value);
};

export const isBeforeOrEqual = (date1: DateInput, date2: DateInput): boolean =>
  !isAfter(toDate(date1), toDate(date2));

export const isAfterOrEqual = (date1: DateInput, date2: DateInput): boolean =>
  !isBefore(toDate(date1), toDate(date2));

export const getElapsedPercentage = (
  startDate: DateInput,
  endDate?: DateInput | null,
): number => {
  if (!endDate) return 0;

  const start = toDate(startDate);
  const end = toDate(endDate);
  end.setHours(23, 59, 59, 999);
  const now = new Date();

  // Si ya llegó o pasó la fecha fin
  if (now >= end) {
    return 100;
  }

  // Si aún no empezó
  if (now <= start) {
    return 0;
  }

  const totalMs = differenceInMilliseconds(end, start);
  const elapsedMs = differenceInMilliseconds(now, start);

  return Math.round((elapsedMs / totalMs) * 100);
};
