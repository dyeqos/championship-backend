import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Column,
} from 'typeorm';

import { Championship } from 'src/championship/entities/championship.orm-entity';
import { State } from 'src/common/enums/state.enum';
import { Venue } from 'src/venues/entities/venue.entity';

@Entity({ name: 'championship_venues' })
@Index('UQ_championship_venue', ['championship', 'venue'], { unique: true })
export class ChampionshipVenue {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => Championship, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'championship_id' })
  championship!: Championship;

  @ManyToOne(() => Venue, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'venue_id' })
  venue!: Venue;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'smallint', default: State.ACTIVE })
  audState!: State;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
