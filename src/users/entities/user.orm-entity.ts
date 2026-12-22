import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ValidRoles } from 'src/auth/enum/valid-roles.enum';
import { State } from 'src/common/enums/state.enum';
import { Person } from 'src/persons/entities/person.orm-entity';

@Entity({ name: 'users' })
@Index('UQ_users_email', ['email'], { unique: true })
export class User {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar' })
  email!: string;

  @Column({ type: 'varchar', select: false })
  password!: string;

  @OneToOne(() => Person, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'person_id', referencedColumnName: 'id' })
  person!: Person;

  @Column({
    type: 'text',
    array: true,
    default: () => `ARRAY['${ValidRoles.GUEST}']::text[]`,
  })
  roles!: string[];

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
