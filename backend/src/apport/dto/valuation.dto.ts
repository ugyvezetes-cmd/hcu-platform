import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';
import { ValuationMethod } from '../entities/apport-record.entity';

export class ValuationDto {
  @IsEnum(ValuationMethod)
  method: ValuationMethod;

  @IsNumber()
  @Min(0.01)
  marketValue?: number;

  @IsNumber()
  @Min(0.01)
  dcfValue?: number;

  @IsNumber()
  @Min(0.01)
  costValue?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  methodology?: string; // Description of valuation methodology
}
