import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = this.extractApiKey(request);

    if (!apiKey) {
      throw new BadRequestException('API key is required in X-API-Key header');
    }

    // TODO: Validate API key against database
    // For now, validate against environment variable
    const validApiKey = process.env.API_KEY_SECRET;

    if (!validApiKey || apiKey !== validApiKey) {
      throw new UnauthorizedException('Invalid API key');
    }

    // Store API key info in request for later use
    (request as any).apiKey = apiKey;

    return true;
  }

  private extractApiKey(request: Request): string | null {
    const apiKey = request.headers['x-api-key'];

    if (!apiKey) {
      return null;
    }

    if (Array.isArray(apiKey)) {
      return apiKey[0];
    }

    return apiKey;
  }
}
