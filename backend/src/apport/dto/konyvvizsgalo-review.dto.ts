import { IsBoolean, IsString, MaxLength, IsOptional } from 'class-validator';

export class KonyvvizsgaloReviewDto {
  @IsBoolean()
  approved: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
