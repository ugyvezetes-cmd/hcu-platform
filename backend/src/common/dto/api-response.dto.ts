import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({
    description: 'Indicates if the request was successful',
  })
  success: boolean;

  @ApiProperty({
    description: 'Response data payload',
  })
  data: T;

  @ApiPropertyOptional({
    description: 'Additional metadata',
  })
  meta?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Error message if request failed',
  })
  message?: string;

  @ApiPropertyOptional({
    description: 'Error code for failed requests',
  })
  errorCode?: string;

  constructor(
    success: boolean,
    data: T,
    meta?: Record<string, any>,
    message?: string,
    errorCode?: string,
  ) {
    this.success = success;
    this.data = data;
    this.meta = meta;
    this.message = message;
    this.errorCode = errorCode;
  }
}

export class SuccessResponseDto<T> extends ApiResponseDto<T> {
  constructor(data: T, meta?: Record<string, any>) {
    super(true, data, meta);
  }
}

export class ErrorResponseDto extends ApiResponseDto<null> {
  constructor(message: string, errorCode: string, meta?: Record<string, any>) {
    super(false, null, meta, message, errorCode);
  }
}
