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

import { Championship } from '../../championship/entities/championship.orm-entity';
import { Parameter } from '../../parameters/entities/parameter.orm-entity';
import { Person } from 'src/persons/entities/person.orm-entity';
import { TeamState } from '../enums/team-state.enum';
import { State } from '../../common/enums/state.enum';

@Entity({ name: 'teams' })
@Index('IDX_teams_championship_audState', ['championship', 'audState'])
export class Team {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @ManyToOne(() => Person, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'teamUser', referencedColumnName: 'id' })
  teamUser!: Person;

  @ManyToOne(() => Championship, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'championship', referencedColumnName: 'id' })
  championship!: Championship;

  @Column({ type: 'smallint', default: TeamState.PENDING })
  state!: TeamState;

  @ManyToOne(() => Parameter, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'color', referencedColumnName: 'value' })
  color?: Parameter | null;

  @Column({ type: 'integer', default: 0 })
  pl!: number;

  @Column({ type: 'integer', default: 0 })
  w!: number;

  @Column({ type: 'integer', default: 0 })
  d!: number;

  @Column({ type: 'integer', default: 0 })
  l!: number;

  @Column({ type: 'integer', default: 0 })
  gf!: number;

  @Column({ type: 'integer', default: 0 })
  ga!: number;

  @Column({ type: 'integer', default: 0 })
  gd!: number;

  @Column({ type: 'integer', default: 0 })
  pts!: number;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
