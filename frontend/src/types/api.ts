import { User, Project, HcuUnit, Verification, Statistics, ApportRecord } from './index';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  search?: string;
  status?: string;
  sector?: string;
  startDate?: string;
  endDate?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresIn: number;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  organizationName: string;
  taxNumber: string;
  organizationType: 'individual' | 'company' | 'nonprofit';
  role: string;
  country: string;
}

export interface RegisterResponse {
  user: User;
  message: string;
}

export interface ProjectRequest {
  title: string;
  description: string;
  sector: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    country: string;
  };
  startDate: string;
  endDate?: string;
  baselineEmissions: number;
  projectEmissions: number;
  leakageEmissions?: number;
  methodology: string;
  investmentAmount: number;
  currency: 'HUF' | 'EUR' | 'USD';
}

export interface VerificationRequest {
  projectId: string;
  monitoringDataId: string;
  findings?: Array<{
    description: string;
    severity: 'minor' | 'major' | 'critical';
    category: string;
  }>;
}

export interface ApportRequest {
  hcuSerialNumbers: string[];
  valuationAmount: number;
  valuationCurrency: 'HUF' | 'EUR';
}

export interface SearchHcuRequest {
  serialNumber: string;
}

export interface UploadDocumentRequest {
  file: File;
  projectId?: string;
  verificationId?: string;
  apportId?: string;
}

export interface UploadDocumentResponse {
  documentId: string;
  url: string;
  filename: string;
}
