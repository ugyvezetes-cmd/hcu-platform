import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { Request } from 'express';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
  async validate(req: Request): Promise<any> {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API key is required');
    }

    const keyArray = Array.isArray(apiKey) ? apiKey[0] : apiKey;
    const validApiKey = process.env.API_KEY_SECRET;

    if (!validApiKey || keyArray !== validApiKey) {
      throw new UnauthorizedException('Invalid API key');
    }

    return { apiKey: keyArray };
  }
}
