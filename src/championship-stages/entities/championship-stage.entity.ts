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

import { Championship } from 'src/championship/entities/championship.orm-entity';
import { State } from 'src/common/enums/state.enum';
import { TieResolution } from '../enums/tie-resolution.enum';
import { StageType } from '../enums/stage-type.enum';

@Entity({ name: 'championship_stages' })
@Index('UQ_championship_stages_position', ['championship', 'position'], {
  unique: true,
})
export class ChampionshipStage {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => Championship, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'championship_id',
    referencedColumnName: 'id',
  })
  championship!: Championship;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({
    type: 'enum',
    enum: StageType,
  })
  type!: StageType;

  // Orden de la fase dentro del campeonato.
  @Column({ type: 'integer' })
  position!: number;

  // Cantidad de equipos que participan en esta fase.
  @Column({
    name: 'expected_team_count',
    type: 'integer',
    nullable: true,
  })
  expectedTeamCount?: number | null;

  // Liga o grupos.
  @Column({ type: 'integer', default: 1 })
  roundsPerOpponent!: number;

  // Eliminación directa.
  @Column({ type: 'integer', default: 1 })
  matchLegs!: number;

  // Duración de cada partido.
  @Column({ type: 'integer', default: 2 })
  matchPeriods!: number;

  @Column({ type: 'integer', default: 25 })
  periodMinutes!: number;

  @Column({ type: 'integer', default: 10 })
  halftimeMinutes!: number;

  // Tiempo de separación entre partidos en la cancha.
  @Column({ type: 'integer', default: 10 })
  slotBufferMinutes!: number;

  // Descanso mínimo del equipo entre partidos.
  @Column({ type: 'integer', default: 60 })
  minTeamRestMinutes!: number;

  // Puntos de clasificación.
  @Column({ type: 'integer', nullable: true })
  winPoints?: number | null;

  @Column({ type: 'integer', nullable: true })
  drawPoints?: number | null;

  @Column({ type: 'integer', nullable: true })
  lossPoints?: number | null;

  // Resolución de empates.
  @Column({
    type: 'enum',
    enum: TieResolution,
    nullable: true,
  })
  tieResolution?: TieResolution | null;

  @Column({ type: 'integer', default: 0 })
  extraTimePeriods!: number;

  @Column({ type: 'integer', default: 0 })
  extraTimeMinutes!: number;

  @Column({ type: 'integer', default: 5 })
  penaltyKicks!: number;

  @Column({ type: 'integer', default: 1 })
  minMatchesBetweenTeamMatches!: number;

  @Column({
    type: 'smallint',
    default: State.ACTIVE,
  })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
