import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '@common/dto/api-response.dto';

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponseDto<T>>
{
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const isMultipart = request.headers['content-type']?.includes(
      'multipart/form-data',
    );

    return next.handle().pipe(
      map((data) => {
        // Skip transformation for file uploads and streaming responses
        if (isMultipart || data instanceof Buffer || data?.pipe) {
          return data;
        }

        // If data is already wrapped in ApiResponseDto, return as-is
        if (data && data.success !== undefined) {
          return data;
        }

        // Wrap successful responses
        return {
          success: true,
          data: data || null,
          meta: {
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
          },
        };
      }),
    );
  }
}
