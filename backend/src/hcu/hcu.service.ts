import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Like } from 'typeorm';
import { HCUUnit, HCUStatus } from './entities/hcu-unit.entity';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { BufferPool } from './entities/buffer-pool.entity';
import { IssueHCUDto } from './dto/issue-hcu.dto';
import { TransferHCUDto } from './dto/transfer-hcu.dto';
import { HCUQueryDto } from './dto/hcu-query.dto';
import { HCUResponseDto, HCUPaginatedResponseDto, HCUStatisticsDto } from './dto/hcu-response.dto';

@Injectable()
export class HCUService {
  private readonly sectorBufferAllocation = {
    EE: 0.1, // Energy Efficiency
    RE: 0.15, // Renewable Energy
    BU: 0.1, // Biomass and Biofuels
    WM: 0.2, // Waste Management
    AG: 0.25, // Agriculture
    TR: 0.15, // Transportation
  };

  constructor(
    @InjectRepository(HCUUnit)
    private hcuRepository: Repository<HCUUnit>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(BufferPool)
    private bufferPoolRepository: Repository<BufferPool>,
  ) {}

  async issueHCU(
    issueDto: IssueHCUDto,
    issuerId: string,
    issuerOrgId: string,
    projectSector: string,
  ): Promise<HCUResponseDto> {
    const serialNumber = this.generateSerialNumber(projectSector, issueDto.vintageYear, issueDto.projectId);

    const hcu = this.hcuRepository.create({
      serialNumber,
      projectId: issueDto.projectId,
      vintageYear: issueDto.vintageYear,
      quantity: issueDto.quantity,
      status: HCUStatus.ISSUED,
      issuanceDate: new Date(),
      issuerOrgId,
      currentOwnerId: issuerId,
      currentOwnerOrgId: issuerOrgId,
      transferHistory: [],
    });

    const saved = await this.hcuRepository.save(hcu);

    // Record issuance transaction
    await this.transactionRepository.save({
      type: TransactionType.ISSUANCE,
      hcuUnitId: saved.id,
      toUserId: issuerId,
      quantity: issueDto.quantity,
      notes: `HCU issued for project ${issueDto.projectId}`,
    });

    // Allocate to buffer pool
    await this.allocateToBufferPool(projectSector, issueDto.vintageYear, issueDto.quantity);

    return this.mapToResponse(saved);
  }

  async findAll(query: HCUQueryDto): Promise<HCUPaginatedResponseDto> {
    const where: FindOptionsWhere<HCUUnit> = {};

    if (query.status) {
      where.status = query.status;
    }
    if (query.projectId) {
      where.projectId = query.projectId;
    }
    if (query.serialNumber) {
      where.serialNumber = Like(`%${query.serialNumber}%`);
    }
    if (query.ownerId) {
      where.currentOwnerId = query.ownerId;
    }
    if (query.ownerOrgId) {
      where.currentOwnerOrgId = query.ownerOrgId;
    }
    if (query.vintageYear) {
      where.vintageYear = query.vintageYear;
    }

    const skip = ((query.page || 1) - 1) * (query.limit || 20);
    const take = query.limit || 20;

    const [units, total] = await this.hcuRepository.findAndCount({
      where,
      skip,
      take,
      order: {
        [query.sortBy || 'createdAt']: query.sortOrder || 'DESC',
      },
    });

    return {
      data: units.map((u) => this.mapToResponse(u)),
      total,
      page: query.page || 1,
      limit: query.limit || 20,
      totalPages: Math.ceil(total / (query.limit || 20)),
    };
  }

  async findOne(id: string): Promise<HCUResponseDto> {
    const unit = await this.hcuRepository.findOne({ where: { id } });
    if (!unit) {
      throw new NotFoundException(`HCU unit with ID ${id} not found`);
    }
    return this.mapToResponse(unit);
  }

  async findBySerialNumber(serialNumber: string): Promise<HCUResponseDto> {
    const unit = await this.hcuRepository.findOne({
      where: { serialNumber },
    });
    if (!unit) {
      throw new NotFoundException(`HCU with serial number ${serialNumber} not found`);
    }
    return this.mapToResponse(unit);
  }

  async transfer(
    id: string,
    transferDto: TransferHCUDto,
    fromUserId: string,
  ): Promise<HCUResponseDto> {
    const unit = await this.hcuRepository.findOne({ where: { id } });
    if (!unit) {
      throw new NotFoundException(`HCU unit with ID ${id} not found`);
    }

    if (unit.status === HCUStatus.RETIRED || unit.status === HCUStatus.CANCELLED) {
      throw new BadRequestException(
        `Cannot transfer ${unit.status} HCU unit`,
      );
    }

    if (unit.currentOwnerId !== fromUserId) {
      throw new BadRequestException('Only current owner can transfer HCU');
    }

    const transfer = {
      fromOwnerId: unit.currentOwnerId,
      fromOrgId: unit.currentOwnerOrgId,
      toOwnerId: transferDto.toUserId,
      toOrgId: transferDto.toOrgId,
      transferDate: new Date(),
      notes: transferDto.notes,
    };

    unit.transferHistory = unit.transferHistory || [];
    unit.transferHistory.push(transfer);
    unit.currentOwnerId = transferDto.toUserId;
    unit.currentOwnerOrgId = transferDto.toOrgId;
    unit.status = HCUStatus.TRANSFERRED;

    const updated = await this.hcuRepository.save(unit);

    // Record transfer transaction
    await this.transactionRepository.save({
      type: TransactionType.TRANSFER,
      hcuUnitId: id,
      fromUserId: fromUserId,
      toUserId: transferDto.toUserId,
      quantity: unit.quantity,
      notes: transferDto.notes,
    });

    return this.mapToResponse(updated);
  }

  async retire(
    id: string,
    reason: string,
    reference: string,
    userId: string,
  ): Promise<HCUResponseDto> {
    const unit = await this.hcuRepository.findOne({ where: { id } });
    if (!unit) {
      throw new NotFoundException(`HCU unit with ID ${id} not found`);
    }

    if (unit.status === HCUStatus.RETIRED || unit.status === HCUStatus.CANCELLED) {
      throw new BadRequestException(
        `Cannot retire ${unit.status} HCU unit`,
      );
    }

    unit.status = HCUStatus.RETIRED;
    unit.retirementDate = new Date();
    unit.retirementReason = reason;
    unit.retirementReference = reference;

    const updated = await this.hcuRepository.save(unit);

    // Record retirement transaction
    await this.transactionRepository.save({
      type: TransactionType.RETIREMENT,
      hcuUnitId: id,
      fromUserId: unit.currentOwnerId,
      quantity: unit.quantity,
      notes: `Retired: ${reason}`,
    });

    return this.mapToResponse(updated);
  }

  async cancel(
    id: string,
    reason: string,
    userId: string,
  ): Promise<HCUResponseDto> {
    const unit = await this.hcuRepository.findOne({ where: { id } });
    if (!unit) {
      throw new NotFoundException(`HCU unit with ID ${id} not found`);
    }

    if (unit.status !== HCUStatus.ISSUED && unit.status !== HCUStatus.PENDING_ISSUANCE) {
      throw new BadRequestException(
        `Can only cancel units in issued or pending_issuance status`,
      );
    }

    unit.status = HCUStatus.CANCELLED;
    unit.cancellationDate = new Date();
    unit.cancellationReason = reason;

    const updated = await this.hcuRepository.save(unit);

    // Record cancellation transaction
    await this.transactionRepository.save({
      type: TransactionType.CANCELLATION,
      hcuUnitId: id,
      quantity: unit.quantity,
      notes: `Cancelled: ${reason}`,
    });

    return this.mapToResponse(updated);
  }

  async getStatistics(): Promise<HCUStatisticsDto> {
    const allUnits = await this.hcuRepository.find();

    const issued = allUnits.filter((u) => u.status === HCUStatus.ISSUED).length;
    const retired = allUnits.filter((u) => u.status === HCUStatus.RETIRED).length;
    const cancelled = allUnits.filter((u) => u.status === HCUStatus.CANCELLED).length;
    const active = issued - retired;

    const byYear: Record<number, { issued: number; retired: number }> = {};
    const bySector: Record<string, { issued: number; retired: number; active: number }> = {};

    allUnits.forEach((unit) => {
      if (!byYear[unit.vintageYear]) {
        byYear[unit.vintageYear] = { issued: 0, retired: 0 };
      }

      if (unit.status === HCUStatus.ISSUED || unit.status === HCUStatus.TRANSFERRED) {
        byYear[unit.vintageYear].issued++;
      } else if (unit.status === HCUStatus.RETIRED) {
        byYear[unit.vintageYear].retired++;
      }
    });

    return {
      totalIssued: issued,
      totalRetired: retired,
      totalCancelled: cancelled,
      totalActive: active,
      byYear,
      bySector: {},
      averageVintageYear: Math.round(
        allUnits.reduce((sum, u) => sum + u.vintageYear, 0) / allUnits.length || 0,
      ),
      totalEmissionReductionVerified: Math.round(
        allUnits.reduce((sum, u) => sum + Number(u.quantity), 0),
      ),
    };
  }

  private generateSerialNumber(sector: string, year: number, projectId: string): string {
    const sectorCode = sector.toUpperCase().substring(0, 2);
    const projectCode = projectId.substring(0, 8).toUpperCase();
    const random = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');
    return `HU-HCU-${sectorCode}-${year}-${projectCode}-${random}`;
  }

  private async allocateToBufferPool(
    sector: string,
    vintageYear: number,
    quantity: number,
  ): Promise<void> {
    const allocation = (this.sectorBufferAllocation as Record<string, number>)[sector] || 0.15;
    const bufferAmount = quantity * allocation;

    let pool = await this.bufferPoolRepository.findOne({
      where: {
        sectorCode: sector,
        vintageYear,
      },
    });

    if (!pool) {
      pool = this.bufferPoolRepository.create({
        sectorCode: sector,
        vintageYear,
        totalAllocated: bufferAmount,
        usedAmount: 0,
        percentageAllocation: allocation * 100,
      });
    } else {
      pool.totalAllocated += bufferAmount;
    }

    await this.bufferPoolRepository.save(pool);
  }

  private mapToResponse(unit: HCUUnit): HCUResponseDto {
    const response = new HCUResponseDto();
    Object.assign(response, unit);
    return response;
  }
}
