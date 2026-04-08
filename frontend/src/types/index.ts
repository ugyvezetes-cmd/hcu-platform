export enum UserRole {
  ADMIN = 'ADMIN',
  PROJECT_DEVELOPER = 'PROJECT_DEVELOPER',
  EKR_AUDITOR = 'EKR_AUDITOR',
  KONYVVIZSGALO = 'KONYVVIZSGALO',
  APPORTOR = 'APPORTOR',
  PUBLIC = 'PUBLIC',
}

export enum ProjectStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  ACTIVE = 'ACTIVE',
  VERIFICATION_PENDING = 'VERIFICATION_PENDING',
  SUSPENDED = 'SUSPENDED',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  FINDINGS_IDENTIFIED = 'FINDINGS_IDENTIFIED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
}

export enum ApportStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  VALUATION_IN_PROGRESS = 'VALUATION_IN_PROGRESS',
  KONYVVIZSGALO_REVIEW = 'KONYVVIZSGALO_REVIEW',
  SHAREHOLDERS_RESOLUTION = 'SHAREHOLDERS_RESOLUTION',
  CEGBIROSAG_SUBMISSION = 'CEGBIROSAG_SUBMISSION',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
}

export enum HcuStatus {
  ISSUED = 'ISSUED',
  TRANSFERRED = 'TRANSFERRED',
  RETIRED = 'RETIRED',
  CANCELLED = 'CANCELLED',
  APPORTED = 'APPORTED',
}

export enum Sector {
  ENERGIAHATEKONYSÁG = 'ENERGIAHATÉKONYSÁG',
  MEGÚJULÓ_ENERGIA = 'MEGÚJULÓ_ENERGIA',
  ÉPÜLETEK = 'ÉPÜLETEK',
  HULLADÉKGAZDÁLKODÁS = 'HULLADÉKGAZDÁLKODÁS',
  MEZŐGAZDASÁG = 'MEZŐGAZDASÁG',
  KÖZLEKEDÉS = 'KÖZLEKEDÉS',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  organization?: Organization;
  createdAt: Date;
  updatedAt: Date;
}

export interface Organization {
  id: string;
  name: string;
  taxNumber: string;
  type: 'individual' | 'company' | 'nonprofit';
  address: string;
  country: string;
  phone?: string;
  website?: string;
  users: User[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  description: string;
  sector: Sector;
  status: ProjectStatus;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    country: string;
  };
  developerId: string;
  developer?: Organization;
  startDate: Date;
  endDate?: Date;
  baselineEmissions: number;
  projectEmissions: number;
  leakageEmissions?: number;
  emissionReductions: number;
  methodology: string;
  investmentAmount: number;
  currency: 'HUF' | 'EUR' | 'USD';
  documents: Document[];
  hcuIssued: number;
  verifications: Verification[];
  monitoring: MonitoringData[];
  apportRecords: ApportRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MonitoringData {
  id: string;
  projectId: string;
  reportingPeriod: {
    startDate: Date;
    endDate: Date;
  };
  actualEmissions: number;
  removals?: number;
  leakageEmissions?: number;
  dataSource: string;
  qcChecks: string[];
  documents: Document[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Verification {
  id: string;
  projectId: string;
  auditorId: string;
  auditor?: User;
  status: VerificationStatus;
  monitoringDataId: string;
  monitoringData?: MonitoringData;
  findings: Finding[];
  reportUrl?: string;
  approvalDate?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Finding {
  id: string;
  verificationId: string;
  description: string;
  severity: 'minor' | 'major' | 'critical';
  category: string;
  resolution?: string;
  resolvedDate?: Date;
}

export interface HcuUnit {
  id: string;
  serialNumber: string;
  projectId: string;
  project?: Project;
  issuanceDate: Date;
  vintage: string;
  status: HcuStatus;
  ownerOrganizationId: string;
  ownerOrganization?: Organization;
  certificates: Certificate[];
  transactions: Transaction[];
  retirementDate?: Date;
  retirementReason?: string;
  apportRecord?: ApportRecord;
  createdAt: Date;
  updatedAt: Date;
}

export interface Certificate {
  id: string;
  hcuId: string;
  hcu?: HcuUnit;
  certificateUrl: string;
  verificationDate: Date;
  auditor: User;
  qrCode: string;
}

export interface Transaction {
  id: string;
  fromHcuId: string;
  toOrganizationId: string;
  fromOrganizationId: string;
  toOrganization?: Organization;
  fromOrganization?: Organization;
  transactionDate: Date;
  transactionType: 'TRANSFER' | 'RETIREMENT' | 'APPORT';
  reference?: string;
}

export interface ApportRecord {
  id: string;
  organizationId: string;
  organization?: Organization;
  hcuUnits: HcuUnit[];
  status: ApportStatus;
  valuationReport?: string;
  valuationAmount: number;
  valuationCurrency: 'HUF' | 'EUR';
  valuationDate?: Date;
  valuationAuditor?: string;
  konyvvizsgaloApprovalDate?: Date;
  konyvvizsgaloRemarks?: string;
  shareholdersResolutionDate?: Date;
  cegbiroságSubmissionDate?: Date;
  cegbiroságRegistrationNumber?: string;
  completionDate?: Date;
  rejectionReason?: string;
  documents: Document[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Document {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  uploadDate: Date;
  uploadedBy: User;
}

export interface Statistics {
  totalHcuIssued: number;
  totalProjects: number;
  totalEmissionReductions: number;
  activeProjects: number;
  hcuByStatus: Record<HcuStatus, number>;
  projectsBySector: Record<Sector, number>;
  monthlyIssuance: MonthlyData[];
  topProjects: ProjectSummary[];
  bufferPoolStatus: BufferPoolStatus;
  apportSummary: ApportSummary;
}

export interface MonthlyData {
  month: string;
  issued: number;
  retired: number;
  transferred: number;
}

export interface ProjectSummary {
  id: string;
  title: string;
  code: string;
  emissionReductions: number;
  hcuIssued: number;
}

export interface BufferPoolStatus {
  totalReserved: number;
  utilizedReserved: number;
  availableReserved: number;
  reservePercentage: number;
}

export interface ApportSummary {
  totalRecords: number;
  pendingReview: number;
  completed: number;
  totalHcuApported: number;
  totalValuation: number;
}
