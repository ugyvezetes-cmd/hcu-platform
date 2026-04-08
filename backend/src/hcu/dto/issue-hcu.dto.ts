import { IsUUID, IsNumber, IsInt, Min, Max } from 'class-validator';

export class IssueHCUDto {
  @IsUUID()
  projectId: string;

  @IsInt()
  @Min(2000)
  @Max(2100)
  vintageYear: number;

  @IsNumber()
  @Min(0.01)
  quantity: number; // tCO2e units to issue
}
