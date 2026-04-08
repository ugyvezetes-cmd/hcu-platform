import { Exclude } from 'class-transformer';
import { ProjectStatus, ProjectSector } from '../entities/project.entity';

export class ProjectResponseDto {
  id: string;

  title: string;

  description?: string;

  sector: ProjectSector;

  status: ProjectStatus;

  methodology: string;

  location: string;

  investmentAmount: number;

  estimatedEmissionReduction: number;

  emissionReductionUnit: string;

  baselineData: string;

  additionalityProof?: string;

  projectStartDate: Date;

  projectEndDate: Date;

  organizationId: string;

  createdByUserId: string;

  lastReviewedByUserId?: string;

  lastReviewedAt?: Date;

  reviewComments?: string;

  verifiedEmissionReduction?: number;

  rejectionReason?: string;

  createdAt: Date;

  updatedAt: Date;

  metadata?: Record<string, any>;
}

export class ProjectsPaginatedResponseDto {
  data: ProjectResponseDto[];

  total: number;

  page: number;

  limit: number;

  totalPages: number;
}
