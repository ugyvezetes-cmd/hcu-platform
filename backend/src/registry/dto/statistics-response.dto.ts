export class ProjectStatisticsDto {
  totalProjects: number;

  projectedEmissionReduction: number;

  verifiedEmissionReduction: number;

  byStatus: Record<string, number>;

  bySector: Record<
    string,
    {
      count: number;
      emissionReduction: number;
      verified: number;
    }
  >;

  byYear: Record<
    number,
    {
      count: number;
      emissionReduction: number;
    }
  >;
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

export class RegistryStatisticsResponseDto {
  projects: ProjectStatisticsDto;

  hcu: HCUStatisticsDto;

  lastUpdated: Date;
}
