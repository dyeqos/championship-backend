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
import { User } from 'src/users/entities/user.orm-entity';
import { FixtureGenerationStatus } from '../enums/fixture-generation-status.enum';

@Entity({ name: 'fixture_generations' })
@Index('UQ_fixture_generation_stage_number', ['stage', 'generationNumber'], {
  unique: true,
})
export class FixtureGeneration {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => ChampionshipStage, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'stage_id' })
  stage!: ChampionshipStage;

  @Column({ type: 'integer' })
  generationNumber!: number;

  // Semilla para reproducir el mismo sorteo.
  @Column({ type: 'varchar', length: 64 })
  seed!: string;

  @Column({ type: 'varchar', length: 32 })
  algorithmVersion!: string;

  @Column({
    type: 'enum',
    enum: FixtureGenerationStatus,
    default: FixtureGenerationStatus.DRAFT,
  })
  status!: FixtureGenerationStatus;

  // Guarda los equipos y reglas usados al generar.
  @Column({ type: 'jsonb' })
  inputSnapshot!: Record<string, unknown>;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'created_by_user_id' })
  createdBy?: User | null;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt?: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
