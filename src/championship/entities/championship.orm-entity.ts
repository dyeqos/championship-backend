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

import { Parameter } from 'src/parameters/entities/parameter.orm-entity';
import { State } from 'src/common/enums/state.enum';
import { Gender } from 'src/common/enums/gender.enum';
import { ChampionshipState } from '../enums/championshipState.enum';

@Entity({ name: 'championships' })
@Index(
  'UQ_championship_identity_version',
  ['name', 'category', 'gender', 'management', 'version'],
  { unique: true },
)
export class Championship {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => Parameter, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'name', referencedColumnName: 'value' })
  name!: Parameter;

  @ManyToOne(() => Parameter, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category', referencedColumnName: 'value' })
  category!: Parameter;

  @Column({ type: 'integer' })
  management!: number;

  @Column({ type: 'integer' })
  version!: number;

  @Column({ type: 'smallint' })
  gender!: Gender;

  @Column({ type: 'timestamptz' })
  dateInit!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  dateEnd?: Date | null;

  @Column({ type: 'smallint', default: ChampionshipState.DRAFT })
  state!: ChampionshipState;

  @Column({ type: 'integer', default: 2 })
  minTeams!: number;

  @Column({ type: 'integer', nullable: true })
  maxTeams?: number | null;

  @Column({ type: 'integer', default: 0 })
  totalTeams!: number;

  @Column({ type: 'boolean', default: true })
  allowRescheduling!: boolean;

  @Column({ type: 'integer', default: 1 })
  maxMatchesPerDay!: number;

  @Column({ type: 'varchar', length: 64, default: 'America/La_Paz' })
  timezone!: string;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
