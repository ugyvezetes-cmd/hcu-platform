import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum ProjectStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  VALIDATED = 'validated',
  REGISTERED = 'registered',
  MONITORING = 'monitoring',
  VERIFICATION_PENDING = 'verification_pending',
  VERIFIED = 'verified',
  COMPLETED = 'completed',
  SUSPENDED = 'suspended',
  REJECTED = 'rejected',
}

export enum ProjectSector {
  EE = 'energy_efficiency',
  RE = 'renewable_energy',
  BU = 'biomass_and_biofuels',
  WM = 'waste_management',
  AG = 'agriculture',
  TR = 'transportation',
}

@Entity('projects')
export class Project extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ProjectSector })
  sector: ProjectSector;

  @Column({ type: 'enum', enum: ProjectStatus, default: ProjectStatus.DRAFT })
  status: ProjectStatus;

  @Column({ type: 'varchar', length: 100 })
  methodology: string;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  investmentAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  estimatedEmissionReduction: number;

  @Column({ type: 'varchar', length: 10 })
  emissionReductionUnit: string; // tCO2e, etc

  @Column({ type: 'text' })
  baselineData: string;

  @Column({ type: 'text', nullable: true })
  additionalityProof: string;

  @Column({ type: 'date' })
  projectStartDate: Date;

  @Column({ type: 'date' })
  projectEndDate: Date;

  @Column({ type: 'uuid' })
  organizationId: string;

  @Column({ type: 'uuid' })
  createdByUserId: string;

  @Column({ type: 'uuid', nullable: true })
  lastReviewedByUserId: string;

  @Column({ type: 'date', nullable: true })
  lastReviewedAt: Date;

  @Column({ type: 'text', nullable: true })
  reviewComments: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  verifiedEmissionReduction: number;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;
}
