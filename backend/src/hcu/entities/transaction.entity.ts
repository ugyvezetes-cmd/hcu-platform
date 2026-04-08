import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum TransactionType {
  ISSUANCE = 'issuance',
  TRANSFER = 'transfer',
  RETIREMENT = 'retirement',
  CANCELLATION = 'cancellation',
}

@Entity('hcu_transactions')
export class Transaction extends BaseEntity {
  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column({ type: 'uuid' })
  hcuUnitId: string;

  @Column({ type: 'uuid', nullable: true })
  fromUserId?: string;

  @Column({ type: 'uuid', nullable: true })
  toUserId?: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  quantity: number;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;

  @Column({ type: 'varchar', length: 100, nullable: true })
  blockchainHash?: string;

  @Column({ type: 'boolean', default: false })
  verified: boolean;
}
