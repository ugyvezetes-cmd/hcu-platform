import {
  Controller,
  Get,
  Post,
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
import { HCUService } from './hcu.service';
import { IssueHCUDto } from './dto/issue-hcu.dto';
import { TransferHCUDto } from './dto/transfer-hcu.dto';
import { HCUQueryDto } from './dto/hcu-query.dto';
import { HCUResponseDto, HCUPaginatedResponseDto, HCUStatisticsDto } from './dto/hcu-response.dto';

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

@ApiTags('HCU Units')
@Controller('hcu')
@ApiBearerAuth()
export class HCUController {
  constructor(private readonly hcuService: HCUService) {}

  @Post('issue')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Issue HCU units',
    description: 'Issue new HCUs for a verified project (admin, registry_operator)',
  })
  @ApiResponse({
    status: 201,
    description: 'HCU issued successfully',
    type: HCUResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async issue(@Body() issueDto: IssueHCUDto): Promise<HCUResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    const orgId = '00000000-0000-0000-0000-000000000001';
    // In real implementation, get sector from project
    return this.hcuService.issueHCU(issueDto, userId, orgId, 'RE');
  }

  @Get()
  @ApiOperation({
    summary: 'List HCU units',
    description: 'Get paginated list of HCU units with filtering',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU units retrieved successfully',
    type: HCUPaginatedResponseDto,
  })
  @ApiQuery({ type: HCUQueryDto })
  async findAll(@Query() query: HCUQueryDto): Promise<HCUPaginatedResponseDto> {
    return this.hcuService.findAll(query);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get HCU statistics',
    description: 'Get aggregate statistics for all HCU units',
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved',
    type: HCUStatisticsDto,
  })
  async getStatistics(): Promise<HCUStatisticsDto> {
    return this.hcuService.getStatistics();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get HCU unit details',
    description: 'Retrieve a single HCU unit with complete history',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU found',
    type: HCUResponseDto,
  })
  @ApiResponse({ status: 404, description: 'HCU not found' })
  async findOne(@Param('id') id: string): Promise<HCUResponseDto> {
    return this.hcuService.findOne(id);
  }

  @Get('serial/:serialNumber')
  @ApiOperation({
    summary: 'Lookup HCU by serial number',
    description: 'Find HCU unit using its serial number',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU found',
    type: HCUResponseDto,
  })
  @ApiResponse({ status: 404, description: 'HCU serial number not found' })
  async findBySerialNumber(
    @Param('serialNumber') serialNumber: string,
  ): Promise<HCUResponseDto> {
    return this.hcuService.findBySerialNumber(serialNumber);
  }

  @Post(':id/transfer')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Transfer HCU unit',
    description: 'Transfer HCU ownership to another user/organization',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU transferred successfully',
    type: HCUResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid transfer operation' })
  async transfer(
    @Param('id') id: string,
    @Body() transferDto: TransferHCUDto,
  ): Promise<HCUResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.hcuService.transfer(id, transferDto, userId);
  }

  @Post(':id/retire')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Retire HCU unit',
    description: 'Retire an HCU unit with reason and reference',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU retired successfully',
    type: HCUResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid retirement operation' })
  async retire(
    @Param('id') id: string,
    @Body() body: { reason: string; reference: string },
  ): Promise<HCUResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.hcuService.retire(id, body.reason, body.reference, userId);
  }

  @Post(':id/cancel')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel HCU unit',
    description: 'Cancel an HCU unit (only for issued/pending units)',
  })
  @ApiResponse({
    status: 200,
    description: 'HCU cancelled successfully',
    type: HCUResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid cancellation operation' })
  async cancel(
    @Param('id') id: string,
    @Body() body: { reason: string },
  ): Promise<HCUResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.hcuService.cancel(id, body.reason, userId);
  }
}
