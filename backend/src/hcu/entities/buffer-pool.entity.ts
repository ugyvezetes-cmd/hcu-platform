import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('buffer_pools')
export class BufferPool extends BaseEntity {
  @Column({ type: 'varchar', length: 50 })
  sectorCode: string; // EE, RE, BU, WM, AG, TR

  @Column({ type: 'integer' })
  vintageYear: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalAllocated: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  usedAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  percentageAllocation: number; // Percentage of issued HCUs

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
