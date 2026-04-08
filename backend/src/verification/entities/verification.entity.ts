import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum VerificationStatus {
  DRAFT = 'draft',
  IN_PROGRESS = 'in_progress',
  FINDINGS_OPEN = 'findings_open',
  FINDINGS_CLOSED = 'findings_closed',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

export enum FindingType {
  CAR = 'CAR', // Corrective Action Request
  CL = 'CL', // Clarification
  FAR = 'FAR', // Forward Action Request
}

export enum FindingSeverity {
  CRITICAL = 'critical',
  MAJOR = 'major',
  MINOR = 'minor',
}

export enum VerificationOpinion {
  UNQUALIFIED = 'unqualified',
  QUALIFIED = 'qualified',
  ADVERSE = 'adverse',
  DISCLAIMER = 'disclaimer',
}

@Entity('verifications')
export class Verification extends BaseEntity {
  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'enum', enum: VerificationStatus, default: VerificationStatus.DRAFT })
  status: VerificationStatus;

  @Column({ type: 'uuid' })
  verifierUserId: string;

  @Column({ type: 'uuid' })
  verifierOrgId: string;

  @Column({ type: 'date' })
  verificationStartDate: Date;

  @Column({ type: 'date', nullable: true })
  verificationEndDate?: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  verifiedEmissionReduction?: number;

  @Column({ type: 'text', nullable: true })
  verificationStatement?: string;

  @Column({
    type: 'enum',
    enum: VerificationOpinion,
    nullable: true,
  })
  opinionType?: VerificationOpinion;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 5 })
  materialityThreshold: number; // 5% default

  @Column({
    type: 'json',
    nullable: true,
  })
  findings: Array<{
    id: string;
    type: FindingType;
    severity: FindingSeverity;
    description: string;
    findingDate: Date;
    status: 'open' | 'closed';
    closureNotes?: string;
    closureDate?: Date;
  }>;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
