import { ProjectStatus, VerificationStatus, ApportStatus, HcuStatus, Sector, UserRole } from '@/types';

export const SECTORS: Record<Sector, string> = {
  [Sector.ENERGIAHATEKONYSÁG]: 'Energiahatékonyság',
  [Sector.MEGÚJULÓ_ENERGIA]: 'Megújuló Energia',
  [Sector.ÉPÜLETEK]: 'Épületek',
  [Sector.HULLADÉKGAZDÁLKODÁS]: 'Hulladékgazdálkodás',
  [Sector.MEZŐGAZDASÁG]: 'Mezőgazdaság',
  [Sector.KÖZLEKEDÉS]: 'Közlekedés',
};

export const PROJECT_STATUSES: Record<ProjectStatus, { label: string; color: string }> = {
  [ProjectStatus.DRAFT]: { label: 'Piszkozat', color: 'bg-gray-100 text-gray-800' },
  [ProjectStatus.SUBMITTED]: { label: 'Beküldve', color: 'bg-blue-100 text-blue-800' },
  [ProjectStatus.APPROVED]: { label: 'Jóváhagyva', color: 'bg-green-100 text-green-800' },
  [ProjectStatus.ACTIVE]: { label: 'Aktív', color: 'bg-hcu-success text-white' },
  [ProjectStatus.VERIFICATION_PENDING]: { label: 'Ellenőrzés folyamatban', color: 'bg-yellow-100 text-yellow-800' },
  [ProjectStatus.SUSPENDED]: { label: 'Felfüggesztve', color: 'bg-orange-100 text-orange-800' },
  [ProjectStatus.COMPLETED]: { label: 'Befejezve', color: 'bg-purple-100 text-purple-800' },
  [ProjectStatus.REJECTED]: { label: 'Elutasítva', color: 'bg-red-100 text-red-800' },
};

export const VERIFICATION_STATUSES: Record<VerificationStatus, { label: string; color: string }> = {
  [VerificationStatus.PENDING]: { label: 'Várakozó', color: 'bg-gray-100 text-gray-800' },
  [VerificationStatus.IN_PROGRESS]: { label: 'Folyamatban', color: 'bg-blue-100 text-blue-800' },
  [VerificationStatus.FINDINGS_IDENTIFIED]: { label: 'Megállapítások azonosítva', color: 'bg-yellow-100 text-yellow-800' },
  [VerificationStatus.APPROVED]: { label: 'Jóváhagyva', color: 'bg-green-100 text-green-800' },
  [VerificationStatus.REJECTED]: { label: 'Elutasítva', color: 'bg-red-100 text-red-800' },
  [VerificationStatus.COMPLETED]: { label: 'Befejezve', color: 'bg-purple-100 text-purple-800' },
};

export const APPORT_STATUSES: Record<ApportStatus, { label: string; color: string }> = {
  [ApportStatus.DRAFT]: { label: 'Piszkozat', color: 'bg-gray-100 text-gray-800' },
  [ApportStatus.SUBMITTED]: { label: 'Beküldve', color: 'bg-blue-100 text-blue-800' },
  [ApportStatus.VALUATION_IN_PROGRESS]: { label: 'Értékelés folyamatban', color: 'bg-yellow-100 text-yellow-800' },
  [ApportStatus.KONYVVIZSGALO_REVIEW]: { label: 'Könyvvizsgáló felülvizsgálat', color: 'bg-cyan-100 text-cyan-800' },
  [ApportStatus.SHAREHOLDERS_RESOLUTION]: { label: 'Részvényesi határozat', color: 'bg-indigo-100 text-indigo-800' },
  [ApportStatus.CEGBIROSAG_SUBMISSION]: { label: 'Cégbíróság benyújtva', color: 'bg-orange-100 text-orange-800' },
  [ApportStatus.COMPLETED]: { label: 'Befejezve', color: 'bg-green-100 text-green-800' },
  [ApportStatus.REJECTED]: { label: 'Elutasítva', color: 'bg-red-100 text-red-800' },
};

export const HCU_STATUSES: Record<HcuStatus, { label: string; color: string }> = {
  [HcuStatus.ISSUED]: { label: 'Kibocsátva', color: 'bg-green-100 text-green-800' },
  [HcuStatus.TRANSFERRED]: { label: 'Átvitt', color: 'bg-blue-100 text-blue-800' },
  [HcuStatus.RETIRED]: { label: 'Nyugdíjazva', color: 'bg-purple-100 text-purple-800' },
  [HcuStatus.CANCELLED]: { label: 'Törölt', color: 'bg-red-100 text-red-800' },
  [HcuStatus.APPORTED]: { label: 'Apportálva', color: 'bg-indigo-100 text-indigo-800' },
};

export const USER_ROLES: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Rendszergazda',
  [UserRole.PROJECT_DEVELOPER]: 'Projekt Fejlesztő',
  [UserRole.EKR_AUDITOR]: 'EKR Auditor',
  [UserRole.KONYVVIZSGALO]: 'Könyvvizsgáló',
  [UserRole.APPORTOR]: 'Apportőr',
  [UserRole.PUBLIC]: 'Nyilvános',
};

export const METHODOLOGIES = {
  ACM0001: 'ACM0001 - Consolidated baseline and monitoring methodology',
  ACM0002: 'ACM0002 - Grid-connected renewable electricity',
  ACM0006: 'ACM0006 - Emissions reduction from use of low carbon',
  ACM0015: 'ACM0015 - Baseline and monitoring for GHG mitigation',
  TOOL0001: 'Tool 01 - Emissions from agriculture',
  TOOL0003: 'Tool 03 - Emissions from biomass',
};

export const FINDING_SEVERITIES = {
  minor: { label: 'Kisebb', color: 'bg-yellow-100 text-yellow-800' },
  major: { label: 'Nagyobb', color: 'bg-orange-100 text-orange-800' },
  critical: { label: 'Kritikus', color: 'bg-red-100 text-red-800' },
};

export const COUNTRIES = {
  HU: 'Magyarország',
  AT: 'Ausztria',
  CZ: 'Csehország',
  SK: 'Szlovákia',
  RO: 'Románia',
  HR: 'Horvátország',
  SI: 'Szlovénia',
  EU: 'Európai Unió',
};

export const ORGANIZATION_TYPES = {
  individual: 'Egyéni vállalkozó',
  company: 'Vállalat',
  nonprofit: 'Nonprofit szervezet',
};

export const CURRENCIES = {
  HUF: 'HUF (Forint)',
  EUR: 'EUR (Euro)',
  USD: 'USD (Amerikai Dollár)',
};

export const NAVIGATION_LINKS = [
  { href: '/public/registry', label: 'Nyilvántartás' },
  { href: '/public/projects', label: 'Projektek' },
  { href: '/public/statistics', label: 'Statisztikák' },
  { href: '/public/search', label: 'Keresés' },
  { href: '/public/about', label: 'Rólunk' },
];

export const PORTAL_NAVIGATION = [
  { href: '/portal/dashboard', label: 'Főoldal', icon: 'Home' },
  { href: '/portal/projects', label: 'Projektek', icon: 'Briefcase' },
  { href: '/portal/verification', label: 'Ellenőrzés', icon: 'CheckCircle' },
  { href: '/portal/apport', label: 'Apport', icon: 'TrendingUp' },
  { href: '/portal/admin', label: 'Admin', icon: 'Settings' },
];

export const HCU_SERIAL_PATTERN = /^HU-HCU-\d{4}-[A-Z0-9]{8}$/;

export const PAGINATION_DEFAULTS = {
  pageSize: 20,
  page: 1,
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  PROJECTS: {
    LIST: '/projects',
    GET: '/projects/:id',
    CREATE: '/projects',
    UPDATE: '/projects/:id',
    DELETE: '/projects/:id',
  },
  HCU: {
    SEARCH: '/hcu/search',
    GET: '/hcu/:id',
    LIST: '/hcu',
  },
  VERIFICATION: {
    LIST: '/verifications',
    GET: '/verifications/:id',
    CREATE: '/verifications',
    UPDATE: '/verifications/:id',
  },
  APPORT: {
    LIST: '/apport',
    GET: '/apport/:id',
    CREATE: '/apport',
    UPDATE: '/apport/:id',
  },
  STATISTICS: '/statistics',
  DOCUMENTS: {
    UPLOAD: '/documents/upload',
    DELETE: '/documents/:id',
  },
};
