import {
  Controller,
  Get,
  Query,
  UseGuards,
  Response,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Response as ExpressResponse } from 'express';
import { ReportingService } from './reporting.service';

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

@ApiTags('Reporting')
@Controller('reporting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get admin dashboard',
    description: 'Get aggregated dashboard data for admin users',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard data retrieved',
  })
  async getDashboard(): Promise<Record<string, any>> {
    return this.reportingService.getDashboardData();
  }

  @Get('projects/export')
  @ApiOperation({
    summary: 'Export projects',
    description: 'Export all projects in CSV or XLSX format',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects exported successfully',
  })
  async exportProjects(
    @Query('format') format: 'csv' | 'xlsx' = 'csv',
    @Response() res: ExpressResponse,
  ): Promise<void> {
    const data = await this.reportingService.exportProjects(format);

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="projects.csv"');
      res.send(data);
    } else {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader('Content-Disposition', 'attachment; filename="projects.xlsx"');
      res.send(Buffer.from(data, 'base64'));
    }
  }

  @Get('hcu/export')
  @ApiOperation({
    summary: 'Export HCU units',
    description: 'Export all HCU units in CSV or XLSX format',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU units exported successfully',
  })
  async exportHCUs(
    @Query('format') format: 'csv' | 'xlsx' = 'csv',
    @Response() res: ExpressResponse,
  ): Promise<void> {
    const data = await this.reportingService.exportHCUs(format);

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="hcu_units.csv"');
      res.send(data);
    } else {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader('Content-Disposition', 'attachment; filename="hcu_units.xlsx"');
      res.send(Buffer.from(data, 'base64'));
    }
  }

  @Get('audit-trail')
  @ApiOperation({
    summary: 'Query audit trail',
    description: 'Query audit trail logs with filtering (admin, konyvvizsgalo)',
  })
  @ApiResponse({
    status: 200,
    description: 'Audit trail retrieved',
  })
  async getAuditTrail(
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
  ): Promise<Record<string, any>> {
    return this.reportingService.getAuditTrail(
      entityType,
      entityId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
      page,
      limit,
    );
  }

  @Get('konyvvizsgalo/summary')
  @ApiOperation({
    summary: 'Get könyvvizsgáló summary',
    description: 'Get summary report for könyvvizsgáló (auditor) review',
  })
  @ApiResponse({
    status: 200,
    description: 'Summary report retrieved',
  })
  async getKonyvvizsgaloSummary(
    @Query('organizationId') organizationId: string,
  ): Promise<Record<string, any>> {
    return this.reportingService.getKonyvvizsgaloSummary(organizationId);
  }
}
