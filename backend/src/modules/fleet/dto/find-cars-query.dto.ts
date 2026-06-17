import { CarStatus } from '@common/enums';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, IsEnum, IsDateString } from 'class-validator';
import { Type, Transform } from 'class-transformer';

import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { ApiLimit, ApiIdsQuery } from '../../../common/decorators/query.decorators';

export class FindCarsQueryDto extends BaseQueryDto {
  @ApiLimit(30)
  limit?: number = 30;

  @ApiIdsQuery('Filter by brand IDs (supports ?brandIds=1&brandIds=2 or ?brandIds=1,2)')
  brandIds?: number[];

  @ApiIdsQuery('Filter by model IDs')
  modelIds?: number[];

  @ApiPropertyOptional({ description: 'Filter by company ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  companyId?: number;

  @ApiPropertyOptional({ description: 'Filter by license plate (partial match)' })
  @IsOptional()
  @IsString()
  licensePlate?: string;

  @ApiPropertyOptional({ enum: CarStatus, description: 'Filter by status' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsEnum(CarStatus)
  status?: CarStatus;

  @ApiIdsQuery('Filter by car type IDs')
  typeIds?: number[];

  @ApiPropertyOptional({ description: 'Filter by one or multiple car IDs (UUIDs)' })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : value?.split(',')))
  ids?: string[];

  @ApiPropertyOptional({ description: 'Filter by city ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cityId?: number;

  @ApiPropertyOptional({ description: 'Filter by pickup point ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pickupPointId?: number;

  @ApiIdsQuery('Filter by fuel type IDs')
  fuelTypeIds?: number[];

  @ApiIdsQuery('Filter by transmission type IDs')
  transmissionTypeIds?: number[];

  @ApiPropertyOptional({ description: 'Min price filter' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Max price filter' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Min engine capacity filter' })
  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => parseFloat(value))
  minEngineCapacity?: number;

  @ApiPropertyOptional({ description: 'Max engine capacity filter' })
  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => parseFloat(value))
  maxEngineCapacity?: number;

  @ApiPropertyOptional({ description: 'Primary sort by popularity (viewsCount or ordersCount)' })
  @IsOptional()
  @IsString()
  popularSort?: 'viewsCount' | 'ordersCount';

  @ApiPropertyOptional({
    description:
      'Availability window start (YYYY-MM-DD). Used together with endDate to exclude cars busy in that range.',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description:
      'Availability window end (YYYY-MM-DD). Used together with startDate to exclude cars busy in that range.',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
