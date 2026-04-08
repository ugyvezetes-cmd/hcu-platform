import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum HCUStatus {
  ISSUED = 'issued',
  TRANSFERRED = 'transferred',
  RETIRED = 'retired',
  CANCELLED = 'cancelled',
  PENDING_ISSUANCE = 'pending_issuance',
}

@Entity('hcu_units')
export class HCUUnit extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  serialNumber: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'enum', enum: HCUStatus, default: HCUStatus.ISSUED })
  status: HCUStatus;

  @Column({ type: 'integer' })
  vintageYear: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  quantity: number; // Number of tCO2e units

  @Column({ type: 'uuid', nullable: true })
  currentOwnerId?: string;

  @Column({ type: 'uuid', nullable: true })
  currentOwnerOrgId?: string;

  @Column({ type: 'uuid', nullable: true })
  issuerOrgId?: string;

  @Column({ type: 'date' })
  issuanceDate: Date;

  @Column({ type: 'date', nullable: true })
  retirementDate?: Date;

  @Column({ type: 'text', nullable: true })
  retirementReason?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  retirementReference?: string;

  @Column({ type: 'text', nullable: true })
  cancellationReason?: string;

  @Column({ type: 'date', nullable: true })
  cancellationDate?: Date;

  @Column({ type: 'json', nullable: true })
  transferHistory: Array<{
    fromOwnerId: string;
    fromOrgId?: string;
    toOwnerId: string;
    toOrgId: string;
    transferDate: Date;
    notes?: string;
  }>;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
