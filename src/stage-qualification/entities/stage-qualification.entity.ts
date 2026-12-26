import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ChampionshipStage } from 'src/championship-stages/entities/championship-stage.entity';
import { QualificationSourceType } from '../enums/qualification-source-type.enum';

@Entity({ name: 'stage_qualifications' })
@Index('UQ_stage_qualification_target_slot', ['targetStage', 'targetSlot'], {
  unique: true,
})
@Index('UQ_stage_qualification_source_rank', ['sourceStage', 'sourceRank'], {
  unique: true,
})
@Index(
  'UQ_stage_qualification_source_match_result',
  ['sourceStage', 'sourceType', 'sourceMatchNumber'],
  { unique: true },
)
export class StageQualification {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @ManyToOne(() => ChampionshipStage, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'source_stage_id' })
  sourceStage!: ChampionshipStage;

  @ManyToOne(() => ChampionshipStage, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'target_stage_id' })
  targetStage!: ChampionshipStage;

  @Column({
    type: 'enum',
    enum: QualificationSourceType,
  })
  sourceType!: QualificationSourceType;

  // Se usa cuando el origen es una posición de tabla.
  @Column({ type: 'integer', nullable: true })
  sourceRank?: number | null;

  // Número del partido dentro de sourceStage.
  // Se usa para clasificar al ganador o perdedor.
  @Column({ type: 'integer', nullable: true })
  sourceMatchNumber?: number | null;

  // Plaza que recibirá este clasificado en targetStage.
  @Column({ type: 'integer' })
  targetSlot!: number;
}
