import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('methodologies')
export class Methodology extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 50 })
  sector: string;

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({ type: 'date' })
  approvalDate: Date;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'varchar', length: 500, nullable: true })
  referenceUrl?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
