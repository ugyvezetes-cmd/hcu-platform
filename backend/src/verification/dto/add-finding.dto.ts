import { IsEnum, IsString, MinLength, MaxLength } from 'class-validator';
import { FindingType, FindingSeverity } from '../entities/verification.entity';

export class AddFindingDto {
  @IsEnum(FindingType)
  type: FindingType;

  @IsEnum(FindingSeverity)
  severity: FindingSeverity;

  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description: string;
}
