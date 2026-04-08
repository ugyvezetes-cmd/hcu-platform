import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  QueryFailedError,
  EntityNotFoundError,
  TypeORMError,
} from 'typeorm';

interface ErrorResponse {
  success: false;
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string;
  errorCode: string;
  details?: any;
}

@Catch(QueryFailedError, EntityNotFoundError, TypeORMError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('TypeOrmExceptionFilter');

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Database operation failed';
    let errorCode = 'DATABASE_ERROR';
    let details: any;

    if (exception instanceof QueryFailedError) {
      const databaseError = exception.driverError as any;

      if (databaseError.code === '23505') {
        // Unique constraint violation
        status = HttpStatus.CONFLICT;
        errorCode = 'UNIQUE_CONSTRAINT_VIOLATION';
        message = 'A record with this information already exists';
        details = {
          constraint: databaseError.constraint,
          detail: databaseError.detail,
        };
      } else if (databaseError.code === '23503') {
        // Foreign key constraint violation
        status = HttpStatus.BAD_REQUEST;
        errorCode = 'FOREIGN_KEY_CONSTRAINT_VIOLATION';
        message = 'Referenced record does not exist';
        details = {
          constraint: databaseError.constraint,
          detail: databaseError.detail,
        };
      } else if (databaseError.code === '23502') {
        // Not null constraint violation
        status = HttpStatus.BAD_REQUEST;
        errorCode = 'NOT_NULL_CONSTRAINT_VIOLATION';
        message = 'Required field is missing';
      } else if (databaseError.code === '22001') {
        // String data right truncation
        status = HttpStatus.BAD_REQUEST;
        errorCode = 'STRING_TOO_LONG';
        message = 'One or more fields exceed maximum length';
      } else {
        status = HttpStatus.BAD_REQUEST;
        errorCode = 'DATABASE_CONSTRAINT_VIOLATION';
        message = databaseError.message || message;
      }

      this.logger.error(
        `Database query failed: ${exception.query}`,
        exception.stack,
      );
    } else if (exception instanceof EntityNotFoundError) {
      status = HttpStatus.NOT_FOUND;
      errorCode = 'ENTITY_NOT_FOUND';
      message = 'The requested resource was not found';
      this.logger.warn(`Entity not found: ${exception.message}`);
    } else {
      this.logger.error(`TypeORM error: ${exception.message}`, exception.stack);
    }

    const errorResponse: ErrorResponse = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      errorCode,
      ...(details && { details }),
    };

    response.status(status).json(errorResponse);
  }
}
