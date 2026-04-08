import { ApportStatus, ValuationMethod } from '../entities/apport-record.entity';

export class ApportAccountingEntryDto {
  entryDate: Date;

  description: string;

  debit: string;

  debitAmount: number;

  credit: string;

  creditAmount: number;

  reference: string;
}

export class ApportResponseDto {
  id: string;

  organizationId: string;

  appointorUserId: string;

  status: ApportStatus;

  description: string;

  valuedAmount?: number;

  valuationMethod?: ValuationMethod;

  valuationMethodology?: string;

  marketValue?: number;

  dcfValue?: number;

  costValue?: number;

  valuationSubmittedByUserId?: string;

  valuationSubmittedAt?: Date;

  konyvvizsgaloUserId?: string;

  konyvvizsgaloReviewNotes?: string;

  konyvvizsgaloApproved?: boolean;

  konyvvizsgaloReviewDate?: Date;

  shareholdersApprovalDate?: Date;

  shareholdersResolution?: string;

  submittedToCourtDate?: Date;

  cegbirosagCaseNumber?: string;

  registrationDate?: Date;

  rejectionReason?: string;

  accountingEntries?: ApportAccountingEntryDto[];

  createdAt: Date;

  updatedAt: Date;

  metadata?: Record<string, any>;
}

export class ApportPaginatedResponseDto {
  data: ApportResponseDto[];

  total: number;

  page: number;

  limit: number;

  totalPages: number;
}
