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
} from '@nestjs/swagger';
import { ApportService } from './apport.service';
import { CreateApportDto } from './dto/create-apport.dto';
import { ValuationDto } from './dto/valuation.dto';
import { KonyvvizsgaloReviewDto } from './dto/konyvvizsgalo-review.dto';
import { ApportResponseDto, ApportPaginatedResponseDto } from './dto/apport-response.dto';
import { ApportStatus } from './entities/apport-record.entity';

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

@ApiTags('Apport')
@Controller('apport')
@ApiBearerAuth()
export class ApportController {
  constructor(private readonly apportService: ApportService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create apport record',
    description: 'Create a new apport record (asset contribution)',
  })
  @ApiResponse({
    status: 201,
    description: 'Apport record created successfully',
    type: ApportResponseDto,
  })
  async create(@Body() createDto: CreateApportDto): Promise<ApportResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.apportService.create(createDto, userId);
  }

  @Get()
  @ApiOperation({
    summary: 'List apport records',
    description: 'Get paginated list of apport records with filtering',
  })
  @ApiResponse({
    status: 200,
    description: 'Apport records retrieved',
    type: ApportPaginatedResponseDto,
  })
  async findAll(
    @Query('orgId') orgId?: string,
    @Query('status') status?: ApportStatus,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<ApportPaginatedResponseDto> {
    return this.apportService.findAll(orgId, status, page, limit);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get apport record details',
    description: 'Retrieve a single apport record with full details',
  })
  @ApiResponse({
    status: 200,
    description: 'Apport record found',
    type: ApportResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Apport record not found' })
  async findOne(@Param('id') id: string): Promise<ApportResponseDto> {
    return this.apportService.findOne(id);
  }

  @Post(':id/valuation')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit valuation',
    description: 'Submit valuation using one of three methods (market, DCF, cost-based)',
  })
  @ApiResponse({
    status: 200,
    description: 'Valuation submitted successfully',
    type: ApportResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid record status' })
  async submitValuation(
    @Param('id') id: string,
    @Body() valuationDto: ValuationDto,
  ): Promise<ApportResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.apportService.submitValuation(id, valuationDto, userId);
  }

  @Post(':id/konyvvizsgalo-review')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit könyvvizsgáló review',
    description: 'Submit auditor (könyvvizsgáló) review and approval',
  })
  @ApiResponse({
    status: 200,
    description: 'Könyvvizsgáló review submitted',
    type: ApportResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid record status' })
  async submitKonyvvizsgaloReview(
    @Param('id') id: string,
    @Body() reviewDto: KonyvvizsgaloReviewDto,
  ): Promise<ApportResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    return this.apportService.submitKonyvvizsgaloReview(id, reviewDto, userId);
  }

  @Post(':id/shareholders-approve')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Record shareholders approval',
    description: 'Record shareholders resolution for apport',
  })
  @ApiResponse({
    status: 200,
    description: 'Shareholders approval recorded',
    type: ApportResponseDto,
  })
  async recordShareholdersApproval(
    @Param('id') id: string,
    @Body() body: { resolution: string },
  ): Promise<ApportResponseDto> {
    return this.apportService.recordShareholdersApproval(id, body.resolution);
  }

  @Post(':id/submit-court')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit to Cégbíróság',
    description: 'Submit apport registration to Hungarian court (Cégbíróság)',
  })
  @ApiResponse({
    status: 200,
    description: 'Submitted to court successfully',
    type: ApportResponseDto,
  })
  async submitToCourt(
    @Param('id') id: string,
    @Body() body: { caseNumber: string },
  ): Promise<ApportResponseDto> {
    return this.apportService.submitToCourt(id, body.caseNumber);
  }

  @Post(':id/register')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Register completion',
    description: 'Complete apport registration and generate accounting entries',
  })
  @ApiResponse({
    status: 200,
    description: 'Apport registration completed',
    type: ApportResponseDto,
  })
  async registerCompletion(@Param('id') id: string): Promise<ApportResponseDto> {
    return this.apportService.registerCompletion(id);
  }

  @Get(':id/accounting-entries')
  @ApiOperation({
    summary: 'Get accounting entries',
    description: 'Retrieve T/K accounting entries for apport',
  })
  @ApiResponse({
    status: 200,
    description: 'Accounting entries retrieved',
  })
  async getAccountingEntries(@Param('id') id: string): Promise<Record<string, any>> {
    return this.apportService.getAccountingEntries(id);
  }
}
