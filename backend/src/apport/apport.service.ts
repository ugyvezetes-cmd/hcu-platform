import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import {
  ApportRecord,
  ApportStatus,
  ValuationMethod,
} from './entities/apport-record.entity';
import { CreateApportDto } from './dto/create-apport.dto';
import { ValuationDto } from './dto/valuation.dto';
import { KonyvvizsgaloReviewDto } from './dto/konyvvizsgalo-review.dto';
import { ApportResponseDto, ApportPaginatedResponseDto } from './dto/apport-response.dto';

@Injectable()
export class ApportService {
  constructor(
    @InjectRepository(ApportRecord)
    private apportRepository: Repository<ApportRecord>,
  ) {}

  async create(
    createDto: CreateApportDto,
    appointorUserId: string,
  ): Promise<ApportResponseDto> {
    const record = this.apportRepository.create({
      ...createDto,
      appointorUserId,
      status: ApportStatus.DRAFT,
      legalReferences: {
        szt: 'Szt. 23.§, Szt. 47.§(3)',
        ptk: 'Ptk. 3:10.§, 3:99.§, 3:161.§',
      },
      accountingEntries: [],
    });

    const saved = await this.apportRepository.save(record);
    return this.mapToResponse(saved);
  }

  async findAll(
    orgId?: string,
    status?: ApportStatus,
    page: number = 1,
    limit: number = 20,
  ): Promise<ApportPaginatedResponseDto> {
    const where: FindOptionsWhere<ApportRecord> = {};

    if (orgId) {
      where.organizationId = orgId;
    }
    if (status) {
      where.status = status;
    }

    const skip = (page - 1) * limit;
    const [records, total] = await this.apportRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: records.map((r) => this.mapToResponse(r)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<ApportResponseDto> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    return this.mapToResponse(record);
  }

  async submitValuation(
    id: string,
    valuationDto: ValuationDto,
    userId: string,
  ): Promise<ApportResponseDto> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    if (record.status !== ApportStatus.DRAFT && record.status !== ApportStatus.VALUATION_PENDING) {
      throw new BadRequestException(
        'Can only submit valuation for draft or valuation_pending records',
      );
    }

    record.valuationMethod = valuationDto.method;
    record.valuationMethodology = valuationDto.methodology;

    switch (valuationDto.method) {
      case ValuationMethod.MARKET:
        record.marketValue = valuationDto.marketValue;
        record.valuedAmount = valuationDto.marketValue;
        break;
      case ValuationMethod.DCF:
        record.dcfValue = valuationDto.dcfValue;
        record.valuedAmount = valuationDto.dcfValue;
        break;
      case ValuationMethod.COST:
        record.costValue = valuationDto.costValue;
        record.valuedAmount = valuationDto.costValue;
        break;
    }

    record.valuationSubmittedByUserId = userId;
    record.valuationSubmittedAt = new Date();
    record.status = ApportStatus.VALUED;

    const updated = await this.apportRepository.save(record);
    return this.mapToResponse(updated);
  }

  async submitKonyvvizsgaloReview(
    id: string,
    reviewDto: KonyvvizsgaloReviewDto,
    konyvvizsgaloUserId: string,
  ): Promise<ApportResponseDto> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    if (record.status !== ApportStatus.VALUED) {
      throw new BadRequestException(
        'Record must be in valued status for könyvvizsgáló review',
      );
    }

    record.konyvvizsgaloUserId = konyvvizsgaloUserId;
    record.konyvvizsgaloReviewNotes = reviewDto.notes;
    record.konyvvizsgaloApproved = reviewDto.approved;
    record.konyvvizsgaloReviewDate = new Date();

    if (reviewDto.approved) {
      record.status = ApportStatus.APPROVED;
    } else {
      record.status = ApportStatus.REJECTED;
      record.rejectionReason = reviewDto.notes;
    }

    const updated = await this.apportRepository.save(record);
    return this.mapToResponse(updated);
  }

  async recordShareholdersApproval(
    id: string,
    resolution: string,
  ): Promise<ApportResponseDto> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    if (record.status !== ApportStatus.APPROVED) {
      throw new BadRequestException(
        'Record must be approved by könyvvizsgáló for shareholders approval',
      );
    }

    record.shareholdersResolution = resolution;
    record.shareholdersApprovalDate = new Date();
    record.status = ApportStatus.SHAREHOLDERS_APPROVED;

    const updated = await this.apportRepository.save(record);
    return this.mapToResponse(updated);
  }

  async submitToCourt(
    id: string,
    caseNumber: string,
  ): Promise<ApportResponseDto> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    if (record.status !== ApportStatus.SHAREHOLDERS_APPROVED) {
      throw new BadRequestException(
        'Record must have shareholders approval before court submission',
      );
    }

    record.cegbirosagCaseNumber = caseNumber;
    record.submittedToCourtDate = new Date();
    record.status = ApportStatus.SUBMITTED_TO_COURT;

    const updated = await this.apportRepository.save(record);
    return this.mapToResponse(updated);
  }

  async registerCompletion(id: string): Promise<ApportResponseDto> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    if (record.status !== ApportStatus.SUBMITTED_TO_COURT) {
      throw new BadRequestException(
        'Record must be submitted to court before registration',
      );
    }

    record.registrationDate = new Date();
    record.status = ApportStatus.REGISTERED;

    // Generate accounting entries
    this.generateAccountingEntries(record);

    const updated = await this.apportRepository.save(record);
    return this.mapToResponse(updated);
  }

  async getAccountingEntries(id: string): Promise<Record<string, any>> {
    const record = await this.apportRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Apport record with ID ${id} not found`);
    }

    return {
      recordId: id,
      entries: record.accountingEntries || [],
      legalReferences: record.legalReferences,
    };
  }

  private generateAccountingEntries(record: ApportRecord): void {
    if (!record.valuedAmount) {
      return;
    }

    const entries = [];

    // Main apport entry: T 114 (Vagyoni értékű jogok) / K 411 (Jegyzett tőke) + K 412 (Tőketartalék)
    entries.push({
      entryDate: new Date(),
      description: 'Apport booking - valuation of contributed asset',
      debit: '114', // Vagyoni értékű jogok (Rights with asset value)
      debitAmount: record.valuedAmount,
      credit: '411', // Jegyzett tőke (Registered capital)
      creditAmount: record.valuedAmount,
      reference: 'Szt. 23.§',
    });

    // Depreciation entry: T 571 (Terv szerinti écs) / K 119 (Vagyoni értékű jogok écs)
    const annualDepreciation = record.valuedAmount / 10; // 10-year depreciation
    entries.push({
      entryDate: new Date(),
      description: 'Planned depreciation on contributed rights',
      debit: '571', // Terv szerinti écs (Planned depreciation)
      debitAmount: annualDepreciation,
      credit: '119', // Vagyoni értékű jogok écs (Depreciation of contributed rights)
      creditAmount: annualDepreciation,
      reference: 'Szt. 47.§(3)',
    });

    record.accountingEntries = entries;
  }

  private mapToResponse(record: ApportRecord): ApportResponseDto {
    const response = new ApportResponseDto();
    Object.assign(response, record);
    return response;
  }
}
