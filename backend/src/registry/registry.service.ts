import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { Project, ProjectStatus } from '../projects/entities/project.entity';
import { HCUUnit, HCUStatus } from '../hcu/entities/hcu-unit.entity';
import { Methodology } from './entities/methodology.entity';
import { Document } from './entities/document.entity';
import { RegistryProjectQueryDto, RegistryHCUSearchDto } from './dto/registry-query.dto';
import { RegistryStatisticsResponseDto } from './dto/statistics-response.dto';

@Injectable()
export class RegistryService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(HCUUnit)
    private hcuRepository: Repository<HCUUnit>,
    @InjectRepository(Methodology)
    private methodologyRepository: Repository<Methodology>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
  ) {}

  async findPublicProjects(
    query: RegistryProjectQueryDto,
  ): Promise<{
    data: Partial<Project>[];
    total: number;
    page: number;
    limit: number;
  }> {
    const where: FindOptionsWhere<Project> = {
      status: ProjectStatus.REGISTERED,
    };

    if (query.sector) {
      where.sector = query.sector as any;
    }

    if (query.searchTerm) {
      where.title = ILike(`%${query.searchTerm}%`);
    }

    const skip = ((query.page || 1) - 1) * (query.limit || 20);
    const take = query.limit || 20;

    const [projects, total] = await this.projectRepository.findAndCount({
      where,
      skip,
      take,
      select: [
        'id',
        'title',
        'description',
        'sector',
        'location',
        'estimatedEmissionReduction',
        'verifiedEmissionReduction',
        'projectStartDate',
        'projectEndDate',
      ],
      order: { createdAt: 'DESC' },
    });

    return {
      data: projects,
      total,
      page: query.page || 1,
      limit: query.limit || 20,
    };
  }

  async findPublicProject(id: string): Promise<Partial<Project>> {
    const project = await this.projectRepository.findOne({
      where: { id, status: ProjectStatus.REGISTERED },
      select: [
        'id',
        'title',
        'description',
        'sector',
        'location',
        'methodology',
        'estimatedEmissionReduction',
        'verifiedEmissionReduction',
        'projectStartDate',
        'projectEndDate',
        'createdAt',
      ],
    });

    if (!project) {
      throw new NotFoundException(
        'Public project not found or not registered',
      );
    }

    return project;
  }

  async searchHCU(query: RegistryHCUSearchDto): Promise<Partial<HCUUnit> | null> {
    const unit = await this.hcuRepository.findOne({
      where: { serialNumber: query.serialNumber },
      select: [
        'id',
        'serialNumber',
        'projectId',
        'status',
        'vintageYear',
        'quantity',
        'issuanceDate',
        'retirementDate',
        'retirementReason',
      ],
    });

    return unit || null;
  }

  async verifyHCU(serialNumber: string): Promise<{
    valid: boolean;
    serialNumber: string;
    status: HCUStatus;
    projectId: string;
    vintageYear: number;
    quantity: number;
    issuanceDate: Date;
    retirementDate?: Date;
    chainOfCustody: string[];
  }> {
    const unit = await this.hcuRepository.findOne({
      where: { serialNumber },
    });

    if (!unit) {
      throw new NotFoundException(`HCU serial number ${serialNumber} not found`);
    }

    const chainOfCustody = this.extractChainOfCustody(unit);

    return {
      valid: unit.status !== HCUStatus.CANCELLED,
      serialNumber: unit.serialNumber,
      status: unit.status,
      projectId: unit.projectId,
      vintageYear: unit.vintageYear,
      quantity: unit.quantity,
      issuanceDate: unit.issuanceDate,
      retirementDate: unit.retirementDate,
      chainOfCustody,
    };
  }

  async getStatistics(): Promise<RegistryStatisticsResponseDto> {
    // Project statistics
    const allProjects = await this.projectRepository.find({
      where: { status: ProjectStatus.REGISTERED },
    });

    const projectStats = {
      totalProjects: allProjects.length,
      projectedEmissionReduction: allProjects.reduce(
        (sum, p) => sum + Number(p.estimatedEmissionReduction),
        0,
      ),
      verifiedEmissionReduction: allProjects.reduce(
        (sum, p) => sum + Number(p.verifiedEmissionReduction || 0),
        0,
      ),
      byStatus: {} as Record<string, number>,
      bySector: {} as Record<string, any>,
      byYear: {} as Record<number, any>,
    };

    allProjects.forEach((p) => {
      // By sector
      if (!projectStats.bySector[p.sector]) {
        projectStats.bySector[p.sector] = {
          count: 0,
          emissionReduction: 0,
          verified: 0,
        };
      }
      projectStats.bySector[p.sector].count++;
      projectStats.bySector[p.sector].emissionReduction += Number(
        p.estimatedEmissionReduction,
      );
      projectStats.bySector[p.sector].verified += Number(
        p.verifiedEmissionReduction || 0,
      );

      // By year
      const year = p.projectStartDate.getFullYear();
      if (!projectStats.byYear[year]) {
        projectStats.byYear[year] = { count: 0, emissionReduction: 0 };
      }
      projectStats.byYear[year].count++;
      projectStats.byYear[year].emissionReduction += Number(
        p.estimatedEmissionReduction,
      );
    });

    // HCU statistics
    const allHCUs = await this.hcuRepository.find();
    const hcuStats = {
      totalIssued: allHCUs.filter(
        (u) =>
          u.status === HCUStatus.ISSUED ||
          u.status === HCUStatus.TRANSFERRED,
      ).length,
      totalRetired: allHCUs.filter((u) => u.status === HCUStatus.RETIRED)
        .length,
      totalCancelled: allHCUs.filter((u) => u.status === HCUStatus.CANCELLED)
        .length,
      totalActive: allHCUs.filter(
        (u) =>
          u.status === HCUStatus.ISSUED ||
          u.status === HCUStatus.TRANSFERRED,
      ).length,
      byYear: {} as Record<number, any>,
      bySector: {} as Record<string, any>,
      averageVintageYear: Math.round(
        allHCUs.reduce((sum, u) => sum + u.vintageYear, 0) / allHCUs.length ||
          0,
      ),
      totalEmissionReductionVerified: Math.round(
        allHCUs.reduce((sum, u) => sum + Number(u.quantity), 0),
      ),
    };

    allHCUs.forEach((u) => {
      if (!hcuStats.byYear[u.vintageYear]) {
        hcuStats.byYear[u.vintageYear] = { issued: 0, retired: 0 };
      }

      if (
        u.status === HCUStatus.ISSUED ||
        u.status === HCUStatus.TRANSFERRED
      ) {
        hcuStats.byYear[u.vintageYear].issued++;
      } else if (u.status === HCUStatus.RETIRED) {
        hcuStats.byYear[u.vintageYear].retired++;
      }
    });

    return {
      projects: projectStats as any,
      hcu: hcuStats as any,
      lastUpdated: new Date(),
    };
  }

  async findMethodologies(active: boolean = true): Promise<Methodology[]> {
    return this.methodologyRepository.find({
      where: { active },
      order: { code: 'ASC' },
    });
  }

  async findMethodologyById(id: string): Promise<Methodology> {
    const methodology = await this.methodologyRepository.findOne({
      where: { id },
    });

    if (!methodology) {
      throw new NotFoundException(`Methodology with ID ${id} not found`);
    }

    return methodology;
  }

  private extractChainOfCustody(unit: HCUUnit): string[] {
    const chain: string[] = [];

    if (unit.issuerOrgId) {
      chain.push(`Issued by: ${unit.issuerOrgId}`);
    }

    if (unit.transferHistory && Array.isArray(unit.transferHistory)) {
      unit.transferHistory.forEach((transfer) => {
        chain.push(
          `Transferred from ${transfer.fromOwnerId} to ${transfer.toOwnerId} on ${transfer.transferDate}`,
        );
      });
    }

    if (unit.retirementDate) {
      chain.push(`Retired on ${unit.retirementDate}: ${unit.retirementReason}`);
    }

    return chain;
  }
}
