import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { ProjectResponseDto, ProjectsPaginatedResponseDto } from './dto/project-response.dto';

// Placeholder guards - implement with your auth strategy
class JwtAuthGuard {
  canActivate() {
    return true;
  }
}

class RoleGuard {
  canActivate() {
    return true;
  }
}

@ApiTags('Projects')
@Controller('projects')
@ApiBearerAuth()
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new project',
    description: 'Create a new carbon credit project (project_developer, admin)',
  })
  @ApiResponse({
    status: 201,
    description: 'Project created successfully',
    type: ProjectResponseDto,
  })
  async create(@Body() createProjectDto: CreateProjectDto): Promise<ProjectResponseDto> {
    // Extract userId from JWT token in real implementation
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.projectsService.create(createProjectDto, userId);
  }

  @Get()
  @ApiOperation({
    summary: 'List all projects',
    description: 'Get paginated list of projects with filtering and sorting',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects retrieved successfully',
    type: ProjectsPaginatedResponseDto,
  })
  @ApiQuery({ type: ProjectQueryDto })
  async findAll(
    @Query() query: ProjectQueryDto,
  ): Promise<ProjectsPaginatedResponseDto> {
    return this.projectsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get project details',
    description: 'Retrieve a single project with all relations',
  })
  @ApiResponse({
    status: 200,
    description: 'Project found',
    type: ProjectResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async findOne(@Param('id') id: string): Promise<ProjectResponseDto> {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Update project',
    description: 'Update project details (owner, admin)',
  })
  @ApiResponse({
    status: 200,
    description: 'Project updated successfully',
    type: ProjectResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.projectsService.update(id, updateProjectDto, userId);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit project for validation',
    description: 'Move project from draft to submitted status',
  })
  @ApiResponse({
    status: 200,
    description: 'Project submitted successfully',
    type: ProjectResponseDto,
  })
  async submit(@Param('id') id: string): Promise<ProjectResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.projectsService.submit(id, userId);
  }

  @Post(':id/validate')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Validate project',
    description: 'Approve or reject project after review (admin, registry_operator)',
  })
  @ApiResponse({
    status: 200,
    description: 'Project validated',
    type: ProjectResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid project status' })
  async validate(
    @Param('id') id: string,
    @Body() body: { approved: boolean; comments?: string },
  ): Promise<ProjectResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.projectsService.validate(id, body.approved, body.comments, userId);
  }

  @Post(':id/register')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Register validated project',
    description: 'Move project to registered status',
  })
  @ApiResponse({
    status: 200,
    description: 'Project registered successfully',
    type: ProjectResponseDto,
  })
  async register(@Param('id') id: string): Promise<ProjectResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.projectsService.register(id, userId);
  }

  @Get(':id/monitoring')
  @ApiOperation({
    summary: 'Get project monitoring data',
    description: 'Retrieve monitoring data for registered projects',
  })
  @ApiResponse({
    status: 200,
    description: 'Monitoring data retrieved',
  })
  async getMonitoring(@Param('id') id: string): Promise<Record<string, any>> {
    return this.projectsService.getMonitoring(id);
  }

  @Post(':id/monitoring')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit monitoring report',
    description: 'Submit monitoring data for project',
  })
  @ApiResponse({
    status: 200,
    description: 'Monitoring report submitted',
    type: ProjectResponseDto,
  })
  async submitMonitoring(
    @Param('id') id: string,
    @Body() data: Record<string, any>,
  ): Promise<ProjectResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.projectsService.submitMonitoring(id, data, userId);
  }
}
