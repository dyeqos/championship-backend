import { dateToString, stringToDate, getElapsedPercentage } from './date.util';

describe('Fechas del campeonato', () => {
  const timezone = 'America/La_Paz';

  afterEach(() => {
    jest.useRealTimers();
  });

  it('convierte una fecha de Bolivia a UTC', () => {
    const date = stringToDate('2027-01-10', timezone);

    expect(date?.toISOString()).toBe('2027-01-10T04:00:00.000Z');
  });

  it('recupera la fecha local de Bolivia', () => {
    const date = new Date('2027-01-10T02:00:00.000Z');

    expect(dateToString(date, timezone)).toBe('2027-01-09');
  });

  it('calcula el progreso sin modificar la fecha original', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2027-01-10T16:00:00.000Z'));

    const start = stringToDate('2027-01-10', timezone)!;
    const end = stringToDate('2027-01-10', timezone)!;

    const originalEnd = end.toISOString();

    expect(getElapsedPercentage(start, end, timezone)).toBe(50);
    expect(end.toISOString()).toBe(originalEnd);
  });

  it('devuelve 0 si no hay fecha final', () => {
    const start = stringToDate('2027-01-10', timezone)!;

    expect(getElapsedPercentage(start, null, timezone)).toBe(0);
  });
});
