import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { State } from 'src/common/enums/state.enum';
import { ParamDomain } from '../enums/param-domain.enum';

@Entity({ name: 'parameters' })
@Index('IDX_parameters_domain', ['domain'])
@Index('IDX_parameters_value_audState', ['value', 'audState'])
export class Parameter {
  @PrimaryGeneratedColumn({ type: 'integer' })
  value!: number;

  @Column({ type: 'enum', enum: ParamDomain })
  domain!: ParamDomain;

  @Column({ type: 'varchar' })
  description!: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
