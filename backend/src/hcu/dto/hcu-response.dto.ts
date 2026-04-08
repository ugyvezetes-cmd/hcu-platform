import { HCUStatus } from '../entities/hcu-unit.entity';

export class HCUResponseDto {
  id: string;

  serialNumber: string;

  projectId: string;

  status: HCUStatus;

  vintageYear: number;

  quantity: number;

  currentOwnerId?: string;

  currentOwnerOrgId?: string;

  issuerOrgId?: string;

  issuanceDate: Date;

  retirementDate?: Date;

  retirementReason?: string;

  retirementReference?: string;

  cancellationReason?: string;

  cancellationDate?: Date;

  transferHistory?: Array<{
    fromOwnerId: string;
    fromOrgId?: string;
    toOwnerId: string;
    toOrgId: string;
    transferDate: Date;
    notes?: string;
  }>;

  createdAt: Date;

  updatedAt: Date;

  metadata?: Record<string, any>;
}

export class HCUPaginatedResponseDto {
  data: HCUResponseDto[];

  total: number;

  page: number;

  limit: number;

  totalPages: number;
}

export class HCUStatisticsDto {
  totalIssued: number;

  totalRetired: number;

  totalCancelled: number;

  totalActive: number;

  byYear: Record<number, { issued: number; retired: number }>;

  bySector: Record<
    string,
    {
      issued: number;
      retired: number;
      active: number;
    }
  >;

  averageVintageYear: number;

  totalEmissionReductionVerified: number;
}
