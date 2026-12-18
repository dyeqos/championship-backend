import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Gender } from 'src/common/enums/gender.enum';
import { State } from 'src/common/enums/state.enum';

@Entity({ name: 'persons' })
@Index('IDX_persons_numberIdentifier', ['numberIdentifier'], { unique: true })
export class Person {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar' })
  firstName!: string;

  @Column({ type: 'varchar', nullable: true })
  lastName?: string | null;

  @Column({ type: 'varchar', nullable: true })
  secondLastName?: string | null;

  @Column({ type: 'date' })
  birthdate!: Date;

  @Column({ type: 'smallint' })
  gender!: Gender;

  @Column({ type: 'integer', unique: true })
  numberIdentifier!: number;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
