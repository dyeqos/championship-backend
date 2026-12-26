import { createHash } from 'node:crypto';

export interface RoundRobinMatch {
  matchNumber: number;
  round: number;
  homeTeamId: number;
  awayTeamId: number;
}

function seededShuffle(teamIds: number[], seed: string): number[] {
  const result = [...teamIds].sort((a, b) => a - b);
  let counter = 0;

  for (let i = result.length - 1; i > 0; i--) {
    const range = i + 1;
    const limit = Math.floor(0x100000000 / range) * range;

    let value: number;

    do {
      value = createHash('sha256')
        .update(JSON.stringify([seed, counter++]))
        .digest()
        .readUInt32BE(0);
    } while (value >= limit);

    const j = value % range;

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function generateRoundRobin(
  teamIds: number[],
  seed: string,
  roundsPerOpponent: number = 1,
): RoundRobinMatch[] {
  if (teamIds.length < 2) {
    throw new Error('Se necesitan al menos dos equipos.');
  }

  if (new Set(teamIds).size !== teamIds.length) {
    throw new Error('Hay equipos duplicados.');
  }

  if (!Number.isInteger(roundsPerOpponent) || roundsPerOpponent < 1) {
    throw new Error('La cantidad de vueltas no es válida.');
  }

  const teams: (number | null)[] = seededShuffle(teamIds, seed);

  // Un equipo descansará en cada jornada si son impares.
  if (teams.length % 2 !== 0) {
    teams.push(null);
  }

  const totalRounds = teams.length - 1;
  const matchesPerRound = teams.length / 2;
  const firstLeg: RoundRobinMatch[] = [];

  for (let round = 1; round <= totalRounds; round++) {
    for (let i = 0; i < matchesPerRound; i++) {
      const first = teams[i];
      const second = teams[teams.length - 1 - i];

      if (first == null || second == null) {
        continue;
      }

      const reverse = (round + i) % 2 === 0;

      firstLeg.push({
        matchNumber: firstLeg.length + 1,
        round,
        homeTeamId: reverse ? second : first,
        awayTeamId: reverse ? first : second,
      });
    }

    // Mantiene fijo el primer equipo y rota los demás.
    const last = teams.pop()!;
    teams.splice(1, 0, last);
  }

  const matches: RoundRobinMatch[] = [];

  for (let leg = 0; leg < roundsPerOpponent; leg++) {
    for (const match of firstLeg) {
      const reverse = leg % 2 !== 0;

      matches.push({
        matchNumber: matches.length + 1,
        round: leg * totalRounds + match.round,
        homeTeamId: reverse ? match.awayTeamId : match.homeTeamId,
        awayTeamId: reverse ? match.homeTeamId : match.awayTeamId,
      });
    }
  }

  return matches;
}
