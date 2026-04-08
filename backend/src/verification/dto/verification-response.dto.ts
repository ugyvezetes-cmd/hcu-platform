import { VerificationStatus, FindingType, FindingSeverity, VerificationOpinion } from '../entities/verification.entity';

export class VerificationFindingDto {
  id: string;

  type: FindingType;

  severity: FindingSeverity;

  description: string;

  findingDate: Date;

  status: 'open' | 'closed';

  closureNotes?: string;

  closureDate?: Date;
}

export class VerificationResponseDto {
  id: string;

  projectId: string;

  status: VerificationStatus;

  verifierUserId: string;

  verifierOrgId: string;

  verificationStartDate: Date;

  verificationEndDate?: Date;

  verifiedEmissionReduction?: number;

  verificationStatement?: string;

  opinionType?: VerificationOpinion;

  materialityThreshold: number;

  findings?: VerificationFindingDto[];

  rejectionReason?: string;

  createdAt: Date;

  updatedAt: Date;

  metadata?: Record<string, any>;
}

export class VerificationPaginatedResponseDto {
  data: VerificationResponseDto[];

  total: number;

  page: number;

  limit: number;

  totalPages: number;
}
