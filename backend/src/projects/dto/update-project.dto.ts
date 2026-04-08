import {
  IsString,
  IsEnum,
  IsNumber,
  IsDate,
  IsOptional,
  MinLength,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectSector } from '../entities/project.entity';

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(ProjectSector)
  sector?: ProjectSector;

  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  methodology?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  investmentAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedEmissionReduction?: number;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  emissionReductionUnit?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  baselineData?: string;

  @IsOptional()
  @IsString()
  additionalityProof?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  projectStartDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  projectEndDate?: Date;
}
