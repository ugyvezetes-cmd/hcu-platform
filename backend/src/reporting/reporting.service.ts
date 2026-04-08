import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Between } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { HCUUnit } from '../hcu/entities/hcu-unit.entity';
import { AuditTrail } from './entities/audit-trail.entity';

@Injectable()
export class ReportingService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(HCUUnit)
    private hcuRepository: Repository<HCUUnit>,
    @InjectRepository(AuditTrail)
    private auditTrailRepository: Repository<AuditTrail>,
  ) {}

  async getDashboardData(): Promise<Record<string, any>> {
    const [projects, hcus, auditCount] = await Promise.all([
      this.projectRepository.find(),
      this.hcuRepository.find(),
      this.auditTrailRepository.count(),
    ]);

    const totalEmissionReduction = projects.reduce(
      (sum, p) => sum + Number(p.estimatedEmissionReduction),
      0,
    );

    const verifiedEmission = projects.reduce(
      (sum, p) => sum + Number(p.verifiedEmissionReduction || 0),
      0,
    );

    const projectsByStatus: Record<string, number> = {};
    projects.forEach((p) => {
      projectsByStatus[p.status] = (projectsByStatus[p.status] || 0) + 1;
    });

    const hcusByStatus: Record<string, number> = {};
    hcus.forEach((h) => {
      hcusByStatus[h.status] = (hcusByStatus[h.status] || 0) + 1;
    });

    return {
      summary: {
        totalProjects: projects.length,
        totalHCUUnits: hcus.length,
        totalEmissionReduction: totalEmissionReduction,
        verifiedEmission: verifiedEmission,
        auditEntries: auditCount,
      },
      projectsByStatus,
      hcusByStatus,
      topSectors: this.getTopSectors(projects),
      recentActivity: auditCount,
    };
  }

  async exportProjects(format: 'csv' | 'xlsx'): Promise<string> {
    const projects = await this.projectRepository.find();

    if (format === 'csv') {
      return this.convertToCSV(projects);
    } else {
      return this.convertToXLSX(projects);
    }
  }

  async exportHCUs(format: 'csv' | 'xlsx'): Promise<string> {
    const hcus = await this.hcuRepository.find();

    if (format === 'csv') {
      return this.convertHCUToCSV(hcus);
    } else {
      return this.convertHCUToXLSX(hcus);
    }
  }

  async getAuditTrail(
    entityType?: string,
    entityId?: string,
    startDate?: Date,
    endDate?: Date,
    page: number = 1,
    limit: number = 50,
  ): Promise<{
    data: AuditTrail[];
    total: number;
    page: number;
    limit: number;
  }> {
    const where: FindOptionsWhere<AuditTrail> = {};

    if (entityType) {
      where.entityType = entityType;
    }
    if (entityId) {
      where.entityId = entityId;
    }
    if (startDate || endDate) {
      where.createdAt = Between(
        startDate || new Date('1970-01-01'),
        endDate || new Date(),
      );
    }

    const skip = (page - 1) * limit;
    const [trails, total] = await this.auditTrailRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: trails,
      total,
      page,
      limit,
    };
  }

  async getKonyvvizsgaloSummary(organizationId: string): Promise<Record<string, any>> {
    const projects = await this.projectRepository.find({
      where: { organizationId },
    });

    const verifications = await this.auditTrailRepository.find({
      where: { entityType: 'verification' },
      order: { createdAt: 'DESC' },
      take: 100,
    });

    const hcus = await this.hcuRepository.find({
      where: { issuerOrgId: organizationId },
    });

    return {
      organizationId,
      projectCount: projects.length,
      registeredProjects: projects.filter((p) => p.status === 'registered').length,
      verifiedProjects: projects.filter((p) => p.verifiedEmissionReduction).length,
      recentVerifications: verifications.slice(0, 10),
      totalHCUIssuanceQuantity: hcus.reduce(
        (sum, h) => sum + Number(h.quantity),
        0,
      ),
      hcuByStatus: this.aggregateHCUByStatus(hcus),
    };
  }

  async recordAuditTrail(
    action: string,
    entityType: string,
    entityId: string,
    userId: string,
    changes: Record<string, any>,
    description?: string,
    ipAddress?: string,
  ): Promise<AuditTrail> {
    const trail = this.auditTrailRepository.create({
      action: action as any,
      entityType,
      entityId,
      userId,
      changes,
      description,
      ipAddress,
    });

    return this.auditTrailRepository.save(trail);
  }

  private getTopSectors(
    projects: Project[],
  ): Record<string, { count: number; reduction: number }> {
    const sectors: Record<string, { count: number; reduction: number }> = {};

    projects.forEach((p) => {
      if (!sectors[p.sector]) {
        sectors[p.sector] = { count: 0, reduction: 0 };
      }
      sectors[p.sector].count++;
      sectors[p.sector].reduction += Number(p.estimatedEmissionReduction);
    });

    return sectors;
  }

  private aggregateHCUByStatus(hcus: HCUUnit[]): Record<string, number> {
    const statusCount: Record<string, number> = {};
    hcus.forEach((h) => {
      statusCount[h.status] = (statusCount[h.status] || 0) + 1;
    });
    return statusCount;
  }

  private convertToCSV(projects: Project[]): string {
    const headers = [
      'ID',
      'Title',
      'Sector',
      'Status',
      'Location',
      'Investment Amount',
      'Estimated Emission Reduction',
      'Verified Emission Reduction',
      'Created At',
    ];

    const rows = projects.map((p) => [
      p.id,
      p.title,
      p.sector,
      p.status,
      p.location,
      p.investmentAmount,
      p.estimatedEmissionReduction,
      p.verifiedEmissionReduction || '',
      p.createdAt,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');

    return csvContent;
  }

  private convertToXLSX(projects: Project[]): string {
    // In real implementation, use a library like xlsx
    // For now, return CSV as base64
    const csv = this.convertToCSV(projects);
    return Buffer.from(csv).toString('base64');
  }

  private convertHCUToCSV(hcus: HCUUnit[]): string {
    const headers = [
      'Serial Number',
      'Project ID',
      'Status',
      'Vintage Year',
      'Quantity',
      'Issuance Date',
      'Retirement Date',
      'Created At',
    ];

    const rows = hcus.map((h) => [
      h.serialNumber,
      h.projectId,
      h.status,
      h.vintageYear,
      h.quantity,
      h.issuanceDate,
      h.retirementDate || '',
      h.createdAt,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');

    return csvContent;
  }

  private convertHCUToXLSX(hcus: HCUUnit[]): string {
    const csv = this.convertHCUToCSV(hcus);
    return Buffer.from(csv).toString('base64');
  }
}
