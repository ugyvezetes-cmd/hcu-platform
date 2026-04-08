import {
  IsEnum,
  IsString,
  IsNumber,
  MinLength,
  MaxLength,
  Min,
} from 'class-validator';
import { VerificationOpinion } from '../entities/verification.entity';

export class CompleteVerificationDto {
  @IsEnum(VerificationOpinion)
  opinionType: VerificationOpinion;

  @IsString()
  @MinLength(50)
  @MaxLength(5000)
  verificationStatement: string;

  @IsNumber()
  @Min(0)
  emissionReductionVerified: number;
}
