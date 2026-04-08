import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User } from './entities/user.entity';
import { Organization } from './entities/organization.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import {
  AuthResponseDto,
  AuthTokenDto,
  RefreshTokenResponseDto,
  UserResponseDto,
} from './dto/auth-response.dto';
import { appConfig } from '@config/app.config';
import { jwtConfig } from '@config/jwt.config';

@Injectable()
export class AuthService {
  private readonly logger = new Logger('AuthService');

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password, role, organizationId, firstName, lastName } =
      registerDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Validate organization if provided
    if (organizationId) {
      const organization = await this.organizationRepository.findOne({
        where: { id: organizationId },
      });

      if (!organization) {
        throw new BadRequestException('Organization not found');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      appConfig().bcryptRounds,
    );

    // Create user
    const userId = uuidv4();
    const user = this.userRepository.create({
      id: userId,
      email,
      password: hashedPassword,
      firstName: firstName || null,
      lastName: lastName || null,
      role,
      organizationId: organizationId || null,
      isEmailVerified: false,
      isActive: true,
    } as any);

    try {
      await this.userRepository.save(user);
      this.logger.log(`User registered successfully: ${email}`);
    } catch (error) {
      this.logger.error(`User registration failed: ${(error as Error).message}`);
      throw new InternalServerErrorException('Failed to create user account');
    }

    const tokens = await this.generateTokens(user);
    return {
      tokens,
      user: this.mapUserToResponse(user),
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    // Find user
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    const tokens = await this.generateTokens(user);
    this.logger.log(`User logged in successfully: ${email}`);

    return {
      tokens,
      user: this.mapUserToResponse(user),
    };
  }

  async refreshTokens(
    refreshToken: string,
  ): Promise<RefreshTokenResponseDto> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: jwtConfig().refreshSecret,
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh token or user');
      }

      // Validate refresh token in database
      if (
        !user.refreshToken ||
        user.refreshToken !== refreshToken ||
        !user.refreshTokenExpiresAt ||
        user.refreshTokenExpiresAt < new Date()
      ) {
        throw new UnauthorizedException('Refresh token is invalid or expired');
      }

      const tokens = await this.generateTokens(user);
      this.logger.log(`Tokens refreshed for user: ${user.email}`);

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenType: 'Bearer',
        expiresIn: jwtConfig().expirationTime,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      refreshToken: undefined,
      refreshTokenExpiresAt: undefined,
    });

    this.logger.log(`User logged out: ${userId}`);
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }

    return null;
  }

  private async generateTokens(user: User): Promise<AuthTokenDto> {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: jwtConfig().secret,
      expiresIn: jwtConfig().expirationTime,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: jwtConfig().refreshSecret,
      expiresIn: jwtConfig().refreshExpirationTime,
    });

    // Store refresh token in database
    const refreshTokenExpiresAt = new Date(
      Date.now() + jwtConfig().refreshExpirationTime * 1000,
    );

    await this.userRepository.update(user.id, {
      refreshToken,
      refreshTokenExpiresAt,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: jwtConfig().expirationTime,
    };
  }

  private mapUserToResponse(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      role: user.role,
      organizationId: user.organizationId,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }
}
