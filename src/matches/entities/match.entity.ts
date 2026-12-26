import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { ChampionshipVenue } from 'src/championship-venues/entities/championship-venue.entity';
import { FixtureGeneration } from 'src/fixture-generations/entities/fixture-generation.entity';
import { Team } from 'src/team/entities/team.orm-entity';
import { State } from 'src/common/enums/state.enum';
import { MatchResultType } from '../enums/match-result-type.enum';
import { MatchState } from '../enums/match-state.enum';

@Entity({ name: 'matches' })
@Index(
  'UQ_matches_generation_number',
  ['stage', 'fixtureGeneration', 'matchNumber'],
  { unique: true },
)
@Index('UQ_matches_manual_number', ['stage', 'matchNumber'], {
  unique: true,
  where: '"fixture_generation_id" IS NULL',
})
export class Match {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => ChampionshipStage, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'stage_id' })
  stage!: ChampionshipStage;

  // Pueden quedar vacíos hasta que se conozcan los clasificados.
  @ManyToOne(() => Team, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'home_team_id' })
  homeTeam?: Team | null;

  @ManyToOne(() => Team, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'away_team_id' })
  awayTeam?: Team | null;

  // La cancha debe estar asociada al campeonato de este partido.
  @ManyToOne(() => ChampionshipVenue, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'championship_venue_id' })
  championshipVenue?: ChampionshipVenue | null;

  // Número local a la fase, usado también por las reglas de clasificación.
  @Column({ type: 'integer' })
  matchNumber!: number;

  @Column({ type: 'integer', nullable: true })
  roundNumber?: number | null;

  @Column({ type: 'smallint', default: 1 })
  legNumber!: number;

  @Column({ type: 'timestamptz', nullable: true })
  scheduledStart?: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  scheduledEnd?: Date | null;

  @Column({
    type: 'enum',
    enum: MatchState,
    default: MatchState.SCHEDULED,
  })
  state!: MatchState;

  @Column({
    type: 'enum',
    enum: MatchResultType,
    nullable: true,
  })
  resultType?: MatchResultType | null;

  // Marcador final del partido, incluida la prórroga.
  @Column({ type: 'integer', nullable: true })
  homeScore?: number | null;

  @Column({ type: 'integer', nullable: true })
  awayScore?: number | null;

  // Se usa cuando el partido se define por penales.
  @Column({ type: 'integer', nullable: true })
  homePenaltyScore?: number | null;

  @Column({ type: 'integer', nullable: true })
  awayPenaltyScore?: number | null;

  @ManyToOne(() => FixtureGeneration, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'fixture_generation_id' })
  fixtureGeneration?: FixtureGeneration | null;

  @ManyToOne(() => Team, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'winner_team_id' })
  winnerTeam?: Team | null;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt?: Date | null;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
