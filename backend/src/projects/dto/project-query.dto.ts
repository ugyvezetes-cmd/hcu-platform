import {
  IsEnum,
  IsUUID,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsDate,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectSector, ProjectStatus } from '../entities/project.entity';

export class ProjectQueryDto {
  @IsOptional()
  @IsEnum(ProjectSector)
  sector?: ProjectSector;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @IsOptional()
  @IsString()
  searchTerm?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
