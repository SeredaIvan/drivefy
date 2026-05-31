import { applyDecorators } from '@nestjs/common';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString, IsEnum, IsBoolean } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export function ApiPage() {
  return applyDecorators(
    ApiPropertyOptional({ default: 1, description: 'Page number' }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
  );
}

export function ApiLimit(defaultLimit = 10) {
  return applyDecorators(
    ApiPropertyOptional({ default: defaultLimit, description: 'Items per page' }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
  );
}

export function ApiSortBy() {
  return applyDecorators(
    ApiPropertyOptional({ description: 'Sort field' }),
    IsOptional(),
    IsString(),
  );
}

export function ApiSortOrder(defaultOrder: 'ASC' | 'DESC' = 'DESC') {
  return applyDecorators(
    ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: defaultOrder, description: 'Sort order' }),
    IsOptional(),
    IsEnum(['ASC', 'DESC'], { message: 'sortOrder must be ASC or DESC' }),
  );
}

export function ApiSearch() {
  return applyDecorators(
    ApiPropertyOptional({ description: 'Filter by search query' }),
    IsOptional(),
    IsString(),
  );
}

export function ApiBooleanQuery(description: string) {
  return applyDecorators(
    ApiPropertyOptional({ description }),
    IsOptional(),
    Transform(({ value }) => {
      if (value === 'true') return true;
      if (value === 'false') return false;
      return value;
    }),
    IsBoolean(),
  );
}
