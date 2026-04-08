import { IsUUID, IsOptional, IsString, MaxLength } from 'class-validator';

export class TransferHCUDto {
  @IsUUID()
  toUserId: string;

  @IsUUID()
  toOrgId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
