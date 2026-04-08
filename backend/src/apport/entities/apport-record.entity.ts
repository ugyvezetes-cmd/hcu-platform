import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum ApportStatus {
  DRAFT = 'draft',
  VALUATION_PENDING = 'valuation_pending',
  VALUED = 'valued',
  KONYVVIZSGALO_REVIEW = 'konyvvizsgalo_review',
  APPROVED = 'approved',
  SHAREHOLDERS_APPROVED = 'shareholders_approved',
  SUBMITTED_TO_COURT = 'submitted_to_court',
  REGISTERED = 'registered',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

export enum ValuationMethod {
  MARKET = 'market',
  DCF = 'dcf', // Discounted Cash Flow
  COST = 'cost',
}

@Entity('apport_records')
export class ApportRecord extends BaseEntity {
  @Column({ type: 'uuid' })
  organizationId: string;

  @Column({ type: 'uuid' })
  appointorUserId: string;

  @Column({ type: 'enum', enum: ApportStatus, default: ApportStatus.DRAFT })
  status: ApportStatus;

  @Column({ type: 'text' })
  description: string; // Description of what's being apported

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  valuedAmount?: number;

  @Column({ type: 'enum', enum: ValuationMethod, nullable: true })
  valuationMethod?: ValuationMethod;

  @Column({ type: 'text', nullable: true })
  valuationMethodology?: string; // Details of valuation methodology

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  marketValue?: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  dcfValue?: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costValue?: number;

  @Column({ type: 'uuid', nullable: true })
  valuationSubmittedByUserId?: string;

  @Column({ type: 'date', nullable: true })
  valuationSubmittedAt?: Date;

  @Column({ type: 'uuid', nullable: true })
  konyvvizsgaloUserId?: string;

  @Column({ type: 'text', nullable: true })
  konyvvizsgaloReviewNotes?: string;

  @Column({ type: 'boolean', nullable: true })
  konyvvizsgaloApproved?: boolean;

  @Column({ type: 'date', nullable: true })
  konyvvizsgaloReviewDate?: Date;

  @Column({ type: 'date', nullable: true })
  shareholdersApprovalDate?: Date;

  @Column({ type: 'text', nullable: true })
  shareholdersResolution?: string;

  @Column({ type: 'date', nullable: true })
  submittedToCourtDate?: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  cegbirosagCaseNumber?: string; // Cégbíróság case number

  @Column({ type: 'date', nullable: true })
  registrationDate?: Date;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  // Accounting entries references
  @Column({
    type: 'json',
    nullable: true,
  })
  accountingEntries: Array<{
    entryDate: Date;
    description: string;
    debit: string; // Account code
    debitAmount: number;
    credit: string; // Account code
    creditAmount: number;
    reference: string; // Legal reference
  }>;

  // Legal references per Hungarian accounting standards
  @Column({ type: 'json', nullable: true })
  legalReferences: {
    csalaladi?: string; // Csalaladi jogi hivatkozás
    szt?: string; // Számviteli törvény
    ptk?: string; // Polgári törvénykönyv
  };

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
