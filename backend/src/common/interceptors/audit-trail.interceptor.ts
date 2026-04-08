import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

interface AuditLog {
  timestamp: string;
  userId: string;
  action: string;
  method: string;
  path: string;
  statusCode: number;
  ipAddress: string;
  userAgent: string;
  duration: number;
  details?: Record<string, any>;
}

@Injectable()
export class AuditTrailInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const startTime = Date.now();

    // Only log mutations (POST, PUT, PATCH, DELETE)
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(
      request.method,
    );

    if (!isMutation) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          const duration = Date.now() - startTime;
          const auditLog: AuditLog = {
            timestamp: new Date().toISOString(),
            userId: (request.user as any)?.sub || 'anonymous',
            action: `${request.method} ${request.path}`,
            method: request.method,
            path: request.path,
            statusCode: response.statusCode,
            ipAddress: this.getClientIp(request),
            userAgent: request.get('user-agent') || 'unknown',
            duration,
            details: {
              query: request.query,
              params: request.params,
            },
          };

          // Store in Redis or database asynchronously
          this.logAuditTrail(auditLog);
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          const auditLog: AuditLog = {
            timestamp: new Date().toISOString(),
            userId: (request.user as any)?.sub || 'anonymous',
            action: `${request.method} ${request.path}`,
            method: request.method,
            path: request.path,
            statusCode: error.status || 500,
            ipAddress: this.getClientIp(request),
            userAgent: request.get('user-agent') || 'unknown',
            duration,
            details: {
              error: error.message,
            },
          };

          this.logAuditTrail(auditLog);
        },
      }),
    );
  }

  private getClientIp(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return request.socket.remoteAddress || 'unknown';
  }

  private logAuditTrail(log: AuditLog): void {
    // TODO: Implement actual logging to Redis/database
    // For now, just log to console in debug mode
    if (process.env.NODE_ENV !== 'production') {
      console.log('[AUDIT TRAIL]', JSON.stringify(log));
    }
  }
}
