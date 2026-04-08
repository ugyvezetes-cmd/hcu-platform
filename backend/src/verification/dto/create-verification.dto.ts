import { IsUUID, IsDate, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateVerificationDto {
  @IsUUID()
  projectId: string;

  @IsDate()
  @Type(() => Date)
  verificationStartDate: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  verificationEndDate?: Date;
}
