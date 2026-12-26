import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';

export function getMatchDurationMinutes(stage: ChampionshipStage): number {
  return (
    stage.matchPeriods * stage.periodMinutes +
    Math.max(0, stage.matchPeriods - 1) * stage.halftimeMinutes
  );
}
