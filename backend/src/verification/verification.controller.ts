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
} from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { CreateVerificationDto } from './dto/create-verification.dto';
import { AddFindingDto } from './dto/add-finding.dto';
import { CompleteVerificationDto } from './dto/complete-verification.dto';
import { VerificationResponseDto, VerificationPaginatedResponseDto } from './dto/verification-response.dto';
import { VerificationStatus } from './entities/verification.entity';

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

@ApiTags('Verifications')
@Controller('verifications')
@ApiBearerAuth()
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create verification',
    description: 'Create a new verification record (ekr_auditor)',
  })
  @ApiResponse({
    status: 201,
    description: 'Verification created successfully',
    type: VerificationResponseDto,
  })
  async create(
    @Body() createDto: CreateVerificationDto,
  ): Promise<VerificationResponseDto> {
    const userId = '00000000-0000-0000-0000-000000000000';
    const orgId = '00000000-0000-0000-0000-000000000001';
    return this.verificationService.create(createDto, userId, orgId);
  }

  @Get()
  @ApiOperation({
    summary: 'List verifications',
    description: 'Get paginated list of verifications with filtering',
  })
  @ApiResponse({
    status: 200,
    description: 'Verifications retrieved',
    type: VerificationPaginatedResponseDto,
  })
  async findAll(
    @Query('projectId') projectId?: string,
    @Query('status') status?: VerificationStatus,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<VerificationPaginatedResponseDto> {
    return this.verificationService.findAll(projectId, status, page, limit);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get verification details',
    description: 'Retrieve a single verification with all findings',
  })
  @ApiResponse({
    status: 200,
    description: 'Verification found',
    type: VerificationResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Verification not found' })
  async findOne(@Param('id') id: string): Promise<VerificationResponseDto> {
    return this.verificationService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Update verification',
    description: 'Update verification details (only draft status)',
  })
  @ApiResponse({
    status: 200,
    description: 'Verification updated',
    type: VerificationResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateVerificationDto>,
  ): Promise<VerificationResponseDto> {
    return this.verificationService.update(id, updateDto);
  }

  @Post(':id/start')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Start verification',
    description: 'Move verification from draft to in_progress status',
  })
  @ApiResponse({
    status: 200,
    description: 'Verification started',
    type: VerificationResponseDto,
  })
  async startVerification(@Param('id') id: string): Promise<VerificationResponseDto> {
    return this.verificationService.startVerification(id);
  }

  @Post(':id/findings')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Add finding',
    description: 'Add a finding (CAR/CL/FAR) to verification',
  })
  @ApiResponse({
    status: 201,
    description: 'Finding added successfully',
    type: VerificationResponseDto,
  })
  async addFinding(
    @Param('id') id: string,
    @Body() findingDto: AddFindingDto,
  ): Promise<VerificationResponseDto> {
    return this.verificationService.addFinding(id, findingDto);
  }

  @Patch(':id/findings/:findingId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Update finding status',
    description: 'Close a finding with closure notes',
  })
  @ApiResponse({
    status: 200,
    description: 'Finding updated',
    type: VerificationResponseDto,
  })
  async updateFindingStatus(
    @Param('id') id: string,
    @Param('findingId') findingId: string,
    @Body() body: { closureNotes: string },
  ): Promise<VerificationResponseDto> {
    return this.verificationService.updateFindingStatus(
      id,
      findingId,
      body.closureNotes,
    );
  }

  @Post(':id/complete')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Complete verification',
    description: 'Complete verification with opinion and statement',
  })
  @ApiResponse({
    status: 200,
    description: 'Verification completed',
    type: VerificationResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid verification status' })
  async complete(
    @Param('id') id: string,
    @Body() completeDto: CompleteVerificationDto,
  ): Promise<VerificationResponseDto> {
    return this.verificationService.complete(id, completeDto);
  }

  @Post(':id/reject')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reject verification',
    description: 'Reject verification with reason',
  })
  @ApiResponse({
    status: 200,
    description: 'Verification rejected',
    type: VerificationResponseDto,
  })
  async reject(
    @Param('id') id: string,
    @Body() body: { rejectionReason: string },
  ): Promise<VerificationResponseDto> {
    return this.verificationService.reject(id, body.rejectionReason);
  }
}
