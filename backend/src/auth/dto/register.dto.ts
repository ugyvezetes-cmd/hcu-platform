import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
  IsUUID,
  IsEnum,
} from 'class-validator';

export type UserRole =
  | 'admin'
  | 'project_developer'
  | 'ekr_auditor'
  | 'registry_operator'
  | 'konyvvizsgalo'
  | 'apportor';

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: 'Must be a valid email address' })
  email: string;

  @ApiProperty({
    description: 'User password (min 8 chars, 1 uppercase, 1 number, 1 special char)',
    minLength: 8,
    maxLength: 255,
    example: 'SecurePassword123!',
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(255, { message: 'Password must not exceed 255 characters' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    {
      message:
        'Password must contain uppercase letter, lowercase letter, number, and special character',
    },
  )
  password: string;

  @ApiPropertyOptional({
    description: 'First name',
    example: 'John',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name',
    example: 'Doe',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  lastName?: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+36301234567',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  phoneNumber?: string;

  @ApiProperty({
    description: 'User role',
    enum: [
      'admin',
      'project_developer',
      'ekr_auditor',
      'registry_operator',
      'konyvvizsgalo',
      'apportor',
    ],
    example: 'project_developer',
  })
  @IsEnum([
    'admin',
    'project_developer',
    'ekr_auditor',
    'registry_operator',
    'konyvvizsgalo',
    'apportor',
  ])
  role: UserRole;

  @ApiPropertyOptional({
    description: 'Organization ID (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;
}
