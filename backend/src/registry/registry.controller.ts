import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { RegistryService } from './registry.service';
import { RegistryProjectQueryDto, RegistryHCUSearchDto } from './dto/registry-query.dto';
import { RegistryStatisticsResponseDto } from './dto/statistics-response.dto';
import { Methodology } from './entities/methodology.entity';

@ApiTags('Public Registry')
@Controller('registry')
export class RegistryController {
  constructor(private readonly registryService: RegistryService) {}

  @Get('projects')
  @ApiOperation({
    summary: 'List public projects',
    description: 'Get paginated list of registered projects (public access)',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects retrieved successfully',
  })
  async getPublicProjects(
    @Query() query: RegistryProjectQueryDto,
  ): Promise<Record<string, any>> {
    return this.registryService.findPublicProjects(query);
  }

  @Get('projects/:id')
  @ApiOperation({
    summary: 'Get public project details',
    description: 'Retrieve details of a registered project (public access)',
  })
  @ApiResponse({
    status: 200,
    description: 'Project found',
  })
  @ApiResponse({ status: 404, description: 'Project not found or not registered' })
  async getPublicProject(@Param('id') id: string): Promise<Record<string, any>> {
    return this.registryService.findPublicProject(id);
  }

  @Get('hcu/search')
  @ApiOperation({
    summary: 'Search HCU units',
    description: 'Public HCU search by serial number',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU search results',
  })
  async searchHCU(
    @Query() query: RegistryHCUSearchDto,
  ): Promise<Record<string, any>> {
    const result = await this.registryService.searchHCU(query);
    return result || { message: 'No HCU found matching criteria' };
  }

  @Get('hcu/:serialNumber/verify')
  @ApiOperation({
    summary: 'Verify HCU authenticity',
    description: 'Verify HCU unit by serial number with chain of custody',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU verification result',
  })
  @ApiResponse({ status: 404, description: 'HCU serial number not found' })
  async verifyHCU(@Param('serialNumber') serialNumber: string): Promise<Record<string, any>> {
    return this.registryService.verifyHCU(serialNumber);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get registry statistics',
    description: 'Get aggregate statistics dashboard data',
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved',
    type: RegistryStatisticsResponseDto,
  })
  async getStatistics(): Promise<RegistryStatisticsResponseDto> {
    return this.registryService.getStatistics();
  }

  @Get('statistics/by-sector')
  @ApiOperation({
    summary: 'Get statistics by sector',
    description: 'Get breakdown of projects and HCUs by sector',
  })
  @ApiResponse({
    status: 200,
    description: 'Sector statistics retrieved',
  })
  async getStatisticsBySector(): Promise<Record<string, any>> {
    const stats = await this.registryService.getStatistics();
    return {
      projectsBySector: stats.projects.bySector,
      hcuBySector: stats.hcu.bySector,
    };
  }

  @Get('statistics/by-year')
  @ApiOperation({
    summary: 'Get statistics by year',
    description: 'Get breakdown of projects and HCUs by year',
  })
  @ApiResponse({
    status: 200,
    description: 'Year statistics retrieved',
  })
  async getStatisticsByYear(): Promise<Record<string, any>> {
    const stats = await this.registryService.getStatistics();
    return {
      projectsByYear: stats.projects.byYear,
      hcuByYear: stats.hcu.byYear,
    };
  }

  @Get('methodologies')
  @ApiOperation({
    summary: 'List methodologies',
    description: 'Get list of approved methodologies',
  })
  @ApiResponse({
    status: 200,
    description: 'Methodologies retrieved',
    type: [Methodology],
  })
  async getMethodologies(
    @Query('active') active: boolean = true,
  ): Promise<Methodology[]> {
    return this.registryService.findMethodologies(active);
  }

  @Get('methodologies/:id')
  @ApiOperation({
    summary: 'Get methodology details',
    description: 'Retrieve details of a specific methodology',
  })
  @ApiResponse({
    status: 200,
    description: 'Methodology found',
    type: Methodology,
  })
  @ApiResponse({ status: 404, description: 'Methodology not found' })
  async getMethodology(@Param('id') id: string): Promise<Methodology> {
    return this.registryService.findMethodologyById(id);
  }
}
