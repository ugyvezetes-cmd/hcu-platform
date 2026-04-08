import {
  IsEnum,
  IsUUID,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsString,
  IsInt,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { HCUStatus } from '../entities/hcu-unit.entity';

export class HCUQueryDto {
  @IsOptional()
  @IsEnum(HCUStatus)
  status?: HCUStatus;

  @IsOptional()
  @IsUUID()
  projectId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  serialNumber?: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsUUID()
  ownerOrgId?: string;

  @IsOptional()
  @IsInt()
  @Min(2000)
  @Max(2100)
  @Type(() => Number)
  vintageYear?: number;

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
