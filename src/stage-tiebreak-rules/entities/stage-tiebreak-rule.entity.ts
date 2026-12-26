import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { StageTiebreakCriterion } from '../enums/stage-tiebreak-criterion.enum';

@Entity({ name: 'stage_tiebreak_rules' })
@Index('UQ_stage_tiebreak_priority', ['stage', 'priority'], { unique: true })
@Index('UQ_stage_tiebreak_criterion', ['stage', 'criterion'], { unique: true })
export class StageTiebreakRule {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => ChampionshipStage, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'stage_id' })
  stage!: ChampionshipStage;

  @Column({
    type: 'enum',
    enum: StageTiebreakCriterion,
  })
  criterion!: StageTiebreakCriterion;

  // Orden de aplicación después de los puntos.
  @Column({ type: 'integer' })
  priority!: number;
}
