import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ChampionshipVenue } from 'src/championship-venues/entities/championship-venue.entity';
import { Match } from 'src/matches/entities/match.entity';
import { User } from 'src/users/entities/user.orm-entity';
import { RescheduleCause } from '../enums/reschedule-cause.enum';

@Entity({ name: 'match_reschedules' })
export class MatchReschedule {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => Match, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'match_id' })
  match!: Match;

  @Column({
    type: 'enum',
    enum: RescheduleCause,
  })
  cause!: RescheduleCause;

  @Column({ type: 'varchar', length: 500 })
  reason!: string;

  @Column({ type: 'timestamptz' })
  previousStart!: Date;

  @Column({ type: 'timestamptz' })
  previousEnd!: Date;

  @Column({ type: 'timestamptz' })
  newStart!: Date;

  @Column({ type: 'timestamptz' })
  newEnd!: Date;

  @ManyToOne(() => ChampionshipVenue, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'previous_venue_id' })
  previousVenue?: ChampionshipVenue | null;

  @ManyToOne(() => ChampionshipVenue, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'new_venue_id' })
  newVenue?: ChampionshipVenue | null;

  @ManyToOne(() => User, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'changed_by_user_id' })
  changedBy!: User;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
