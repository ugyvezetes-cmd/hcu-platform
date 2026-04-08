import { PaginatedResponseDto } from '@common/dto/pagination.dto';

export class PaginationUtil {
  static calculateOffset(page: number, limit: number): number {
    if (page < 1 || limit < 1) {
      return 0;
    }
    return (page - 1) * limit;
  }

  static createPaginatedResponse<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
  ): PaginatedResponseDto<T> {
    return new PaginatedResponseDto(data, page, limit, total);
  }

  static validatePaginationParams(
    page?: number,
    limit?: number,
  ): { page: number; limit: number } {
    const validPage = Math.max(1, page || 1);
    const validLimit = Math.min(100, Math.max(1, limit || 20));

    return {
      page: validPage,
      limit: validLimit,
    };
  }
}
