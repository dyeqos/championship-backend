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
import { WeekDay } from '../enums/week-day.enum';

@Entity({ name: 'championship_schedules' })
@Index(
  'UQ_championship_schedule_window',
  ['championship', 'dayOfWeek', 'startTime', 'endTime'],
  { unique: true },
)
export class ChampionshipSchedule {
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

  @Column({ type: 'smallint' })
  dayOfWeek!: WeekDay;

  // Hora local del campeonato, interpretada según Championship.timezone.
  @Column({ type: 'time' })
  startTime!: string;

  @Column({ type: 'time' })
  endTime!: string;

  // Permite desactivar una franja sin eliminarla.
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
