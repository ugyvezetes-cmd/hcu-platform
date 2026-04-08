import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuthTokenDto {
  @ApiProperty({
    description: 'JWT access token (15 minutes expiration)',
  })
  accessToken: string;

  @ApiProperty({
    description: 'JWT refresh token (7 days expiration)',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Token type',
    example: 'Bearer',
  })
  tokenType: string;

  @ApiProperty({
    description: 'Access token expiration time in seconds',
  })
  expiresIn: number;
}

export class UserResponseDto {
  @ApiProperty({
    description: 'User UUID',
  })
  id: string;

  @ApiProperty({
    description: 'User email address',
  })
  email: string;

  @ApiPropertyOptional({
    description: 'First name',
  })
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name',
  })
  lastName?: string;

  @ApiPropertyOptional({
    description: 'Phone number',
  })
  phoneNumber?: string;

  @ApiProperty({
    description: 'User role',
  })
  role: string;

  @ApiPropertyOptional({
    description: 'Organization ID',
  })
  organizationId?: string;

  @ApiProperty({
    description: 'Whether email is verified',
  })
  isEmailVerified: boolean;

  @ApiProperty({
    description: 'Whether user is active',
  })
  isActive: boolean;

  @ApiPropertyOptional({
    description: 'Last login timestamp',
  })
  lastLoginAt?: Date;

  @ApiProperty({
    description: 'Account creation timestamp',
  })
  createdAt: Date;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'Authentication tokens',
    type: AuthTokenDto,
  })
  tokens: AuthTokenDto;

  @ApiProperty({
    description: 'User information',
    type: UserResponseDto,
  })
  user: UserResponseDto;
}

export class RefreshTokenResponseDto {
  @ApiProperty({
    description: 'New JWT access token',
  })
  accessToken: string;

  @ApiProperty({
    description: 'New JWT refresh token',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Token type',
    example: 'Bearer',
  })
  tokenType: string;

  @ApiProperty({
    description: 'Access token expiration time in seconds',
  })
  expiresIn: number;
}
