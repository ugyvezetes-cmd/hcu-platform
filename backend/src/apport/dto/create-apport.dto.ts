import { IsUUID, IsString, MinLength, MaxLength } from 'class-validator';

export class CreateApportDto {
  @IsUUID()
  organizationId: string;

  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description: string; // Description of the asset being apported
}
