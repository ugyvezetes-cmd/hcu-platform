import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Verification, VerificationStatus } from './entities/verification.entity';
import { CreateVerificationDto } from './dto/create-verification.dto';
import { AddFindingDto } from './dto/add-finding.dto';
import { CompleteVerificationDto } from './dto/complete-verification.dto';
import { VerificationResponseDto, VerificationPaginatedResponseDto } from './dto/verification-response.dto';

@Injectable()
export class VerificationService {
  constructor(
    @InjectRepository(Verification)
    private verificationRepository: Repository<Verification>,
  ) {}

  async create(
    createDto: CreateVerificationDto,
    verifierId: string,
    verifierOrgId: string,
  ): Promise<VerificationResponseDto> {
    const verification = this.verificationRepository.create({
      ...createDto,
      verifierUserId: verifierId,
      verifierOrgId,
      status: VerificationStatus.DRAFT,
      findings: [],
    });

    const saved = await this.verificationRepository.save(verification);
    return this.mapToResponse(saved);
  }

  async findAll(
    projectId?: string,
    status?: VerificationStatus,
    page: number = 1,
    limit: number = 20,
  ): Promise<VerificationPaginatedResponseDto> {
    const where: FindOptionsWhere<Verification> = {};

    if (projectId) {
      where.projectId = projectId;
    }
    if (status) {
      where.status = status;
    }

    const skip = (page - 1) * limit;
    const [verifications, total] = await this.verificationRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: verifications.map((v) => this.mapToResponse(v)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    return this.mapToResponse(verification);
  }

  async update(
    id: string,
    updateDto: Partial<CreateVerificationDto>,
  ): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    if (verification.status !== VerificationStatus.DRAFT) {
      throw new BadRequestException(
        'Can only update verifications in draft status',
      );
    }

    Object.assign(verification, updateDto);
    const updated = await this.verificationRepository.save(verification);
    return this.mapToResponse(updated);
  }

  async addFinding(
    id: string,
    findingDto: AddFindingDto,
  ): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    if (
      ![VerificationStatus.DRAFT, VerificationStatus.IN_PROGRESS, VerificationStatus.FINDINGS_OPEN].includes(
        verification.status,
      )
    ) {
      throw new BadRequestException(
        'Can only add findings to draft or in_progress verifications',
      );
    }

    const newFinding = {
      id: uuidv4(),
      type: findingDto.type,
      severity: findingDto.severity,
      description: findingDto.description,
      findingDate: new Date(),
      status: 'open' as const,
    };

    verification.findings = verification.findings || [];
    verification.findings.push(newFinding);

    if (verification.status === VerificationStatus.DRAFT) {
      verification.status = VerificationStatus.FINDINGS_OPEN;
    }

    const updated = await this.verificationRepository.save(verification);
    return this.mapToResponse(updated);
  }

  async updateFindingStatus(
    id: string,
    findingId: string,
    closureNotes: string,
  ): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    if (!verification.findings || !Array.isArray(verification.findings)) {
      throw new NotFoundException('No findings in this verification');
    }

    const finding = verification.findings.find((f) => f.id === findingId);
    if (!finding) {
      throw new NotFoundException(`Finding with ID ${findingId} not found`);
    }

    finding.status = 'closed';
    finding.closureNotes = closureNotes;
    finding.closureDate = new Date();

    const hasOpenFindings = verification.findings.some(
      (f) => f.status === 'open',
    );

    if (!hasOpenFindings && verification.status === VerificationStatus.FINDINGS_OPEN) {
      verification.status = VerificationStatus.FINDINGS_CLOSED;
    }

    const updated = await this.verificationRepository.save(verification);
    return this.mapToResponse(updated);
  }

  async complete(
    id: string,
    completeDto: CompleteVerificationDto,
  ): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    if (
      ![
        VerificationStatus.FINDINGS_CLOSED,
        VerificationStatus.FINDINGS_OPEN,
        VerificationStatus.IN_PROGRESS,
      ].includes(verification.status)
    ) {
      throw new BadRequestException(
        'Verification must be in appropriate status to complete',
      );
    }

    verification.status = VerificationStatus.COMPLETED;
    verification.verificationEndDate = new Date();
    verification.opinionType = completeDto.opinionType;
    verification.verificationStatement = completeDto.verificationStatement;
    verification.verifiedEmissionReduction = completeDto.emissionReductionVerified;

    const updated = await this.verificationRepository.save(verification);
    return this.mapToResponse(updated);
  }

  async reject(
    id: string,
    rejectionReason: string,
  ): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    verification.status = VerificationStatus.REJECTED;
    verification.rejectionReason = rejectionReason;

    const updated = await this.verificationRepository.save(verification);
    return this.mapToResponse(updated);
  }

  async startVerification(id: string): Promise<VerificationResponseDto> {
    const verification = await this.verificationRepository.findOne({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    if (verification.status !== VerificationStatus.DRAFT) {
      throw new BadRequestException(
        'Can only start draft verifications',
      );
    }

    verification.status = VerificationStatus.IN_PROGRESS;

    const updated = await this.verificationRepository.save(verification);
    return this.mapToResponse(updated);
  }

  private mapToResponse(verification: Verification): VerificationResponseDto {
    const response = new VerificationResponseDto();
    Object.assign(response, verification);
    return response;
  }
}
