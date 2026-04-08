import {
  IsString,
  IsEnum,
  IsNumber,
  IsDate,
  IsOptional,
  IsUUID,
  MinLength,
  MaxLength,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectSector } from '../entities/project.entity';

export class CreateProjectDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(ProjectSector)
  sector: ProjectSector;

  @IsString()
  @MinLength(5)
  @MaxLength(100)
  methodology: string;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  location: string;

  @IsNumber()
  @Min(0)
  investmentAmount: number;

  @IsNumber()
  @Min(0)
  estimatedEmissionReduction: number;

  @IsString()
  @MaxLength(10)
  emissionReductionUnit: string; // tCO2e, etc

  @IsString()
  @MinLength(10)
  baselineData: string;

  @IsOptional()
  @IsString()
  additionalityProof?: string;

  @IsDate()
  @Type(() => Date)
  projectStartDate: Date;

  @IsDate()
  @Type(() => Date)
  projectEndDate: Date;

  @IsUUID()
  organizationId: string;
}
