import {
  Controller,
  Post,
  Param,
  Res,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CertificatesService } from './certificates.service';

@ApiTags('Certificates')
@Controller('certificates')
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Post(':projectId/issue')
  @ApiOperation({
    summary: 'Issue HCU certificate for a project',
    description:
      'Generates a PDF certificate for the given verified project and streams it back.',
  })
  @ApiParam({ name: 'projectId', description: 'Project UUID' })
  @ApiResponse({ status: 201, description: 'Certificate generated (PDF)' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async issue(
    @Param('projectId') projectId: string,
    @Res() res: Response,
  ): Promise<void> {
    const { buffer, filename } =
      await this.certificatesService.issueCertificate(projectId);

    if (!buffer) {
      throw new NotFoundException(`Project ${projectId} not found`);
    }

    res.status(HttpStatus.CREATED);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`,
    );
    res.send(buffer);
  }
}
