import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Like, Between, ILike } from 'typeorm';
import { Project, ProjectStatus, ProjectSector } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { ProjectResponseDto, ProjectsPaginatedResponseDto } from './dto/project-response.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
  ) {}

  async create(
    createProjectDto: CreateProjectDto,
    userId: string,
  ): Promise<ProjectResponseDto> {
    if (createProjectDto.projectEndDate <= createProjectDto.projectStartDate) {
      throw new BadRequestException('Project end date must be after start date');
    }

    const project = this.projectRepository.create({
      ...createProjectDto,
      createdByUserId: userId,
      status: ProjectStatus.DRAFT,
    });

    const saved = await this.projectRepository.save(project);
    return this.mapToResponse(saved);
  }

  async findAll(
    query: ProjectQueryDto,
  ): Promise<ProjectsPaginatedResponseDto> {
    const where: FindOptionsWhere<Project> = {};

    if (query.sector) {
      where.sector = query.sector;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.organizationId) {
      where.organizationId = query.organizationId;
    }
    if (query.searchTerm) {
      where.title = ILike(`%${query.searchTerm}%`);
    }
    if (query.startDate || query.endDate) {
      where.projectStartDate = Between(
        query.startDate || new Date('1970-01-01'),
        query.endDate || new Date(),
      );
    }

    const skip = ((query.page || 1) - 1) * (query.limit || 20);
    const take = query.limit || 20;

    const [projects, total] = await this.projectRepository.findAndCount({
      where,
      skip,
      take,
      order: {
        [query.sortBy || 'createdAt']: query.sortOrder || 'DESC',
      },
    });

    return {
      data: projects.map((p) => this.mapToResponse(p)),
      total,
      page: query.page || 1,
      limit: query.limit || 20,
      totalPages: Math.ceil(total / (query.limit || 20)),
    };
  }

  async findOne(id: string): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    return this.mapToResponse(project);
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    userId: string,
  ): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (
      project.status !== ProjectStatus.DRAFT &&
      project.status !== ProjectStatus.REJECTED
    ) {
      throw new BadRequestException(
        'Can only update projects in draft or rejected status',
      );
    }

    Object.assign(project, updateProjectDto, {
      updatedBy: userId,
    });

    const updated = await this.projectRepository.save(project);
    return this.mapToResponse(updated);
  }

  async submit(id: string, userId: string): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (project.status !== ProjectStatus.DRAFT) {
      throw new BadRequestException(
        `Cannot submit project in ${project.status} status`,
      );
    }

    project.status = ProjectStatus.SUBMITTED;
    project.updatedBy = userId;

    const updated = await this.projectRepository.save(project);
    return this.mapToResponse(updated);
  }

  async validate(
    id: string,
    approved: boolean,
    comments?: string,
    userId?: string,
  ): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (project.status !== ProjectStatus.SUBMITTED) {
      throw new BadRequestException(
        `Cannot validate project in ${project.status} status`,
      );
    }

    if (approved) {
      project.status = ProjectStatus.VALIDATED;
      project.lastReviewedAt = new Date();
      project.lastReviewedByUserId = userId as string;
      project.reviewComments = comments;
    } else {
      project.status = ProjectStatus.REJECTED;
      project.rejectionReason = comments;
    }

    project.updatedBy = userId as string;
    const updated = await this.projectRepository.save(project);
    return this.mapToResponse(updated);
  }

  async register(id: string, userId: string): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (project.status !== ProjectStatus.VALIDATED) {
      throw new BadRequestException(
        `Cannot register project in ${project.status} status`,
      );
    }

    project.status = ProjectStatus.REGISTERED;
    project.updatedBy = userId;

    const updated = await this.projectRepository.save(project);
    return this.mapToResponse(updated);
  }

  async getMonitoring(id: string): Promise<Record<string, any>> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (
      ![
        ProjectStatus.REGISTERED,
        ProjectStatus.MONITORING,
        ProjectStatus.VERIFICATION_PENDING,
        ProjectStatus.VERIFIED,
        ProjectStatus.COMPLETED,
      ].includes(project.status)
    ) {
      throw new BadRequestException(
        'Project must be registered or beyond to have monitoring data',
      );
    }

    return {
      projectId: project.id,
      status: project.status,
      estimatedEmissionReduction: project.estimatedEmissionReduction,
      verifiedEmissionReduction: project.verifiedEmissionReduction,
      monitoringStartDate:
        project.status === ProjectStatus.REGISTERED
          ? new Date()
          : project.lastReviewedAt,
    };
  }

  async submitMonitoring(
    id: string,
    data: Record<string, any>,
    userId: string,
  ): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (
      ![ProjectStatus.REGISTERED, ProjectStatus.MONITORING].includes(
        project.status,
      )
    ) {
      throw new BadRequestException(
        'Project must be in registered or monitoring status',
      );
    }

    project.status = ProjectStatus.MONITORING;
    project.metadata = {
      ...project.metadata,
      lastMonitoringSubmission: {
        date: new Date(),
        data,
        submittedBy: userId,
      },
    };
    project.updatedBy = userId;

    const updated = await this.projectRepository.save(project);
    return this.mapToResponse(updated);
  }

  async suspend(id: string, userId: string): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    project.status = ProjectStatus.SUSPENDED;
    project.updatedBy = userId;

    const updated = await this.projectRepository.save(project);
    return this.mapToResponse(updated);
  }

  private mapToResponse(project: Project): ProjectResponseDto {
    const response = new ProjectResponseDto();
    Object.assign(response, project);
    return response;
  }
}
