import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { CarStatus } from '@common/types';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { ApiLimit } from '../../../common/decorators/query.decorators';

export class FindCarsQueryDto extends BaseQueryDto {
  @ApiLimit(30)
  limit?: number = 30;

  @ApiPropertyOptional({ description: 'Filter by brand ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  brandId?: number;

  @ApiPropertyOptional({ description: 'Filter by model ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  modelId?: number;

  @ApiPropertyOptional({ description: 'Filter by company ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  companyId?: number;

  @ApiPropertyOptional({ description: 'Filter by brand name (partial match)' })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional({ description: 'Filter by model name (partial match)' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Filter by license plate (partial match)' })
  @IsOptional()
  @IsString()
  licensePlate?: string;

  @ApiPropertyOptional({ enum: CarStatus, description: 'Filter by status' })
  @IsOptional()
  @IsEnum(CarStatus)
  status?: CarStatus;

  @ApiPropertyOptional({ description: 'Filter by car type ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  typeId?: number;

  @ApiPropertyOptional({ description: 'Filter by pickup point ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pickupPointId?: number;

  @ApiPropertyOptional({ description: 'Filter by fuel type ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  fuelTypeId?: number;

  @ApiPropertyOptional({ description: 'Filter by transmission type ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  transmissionTypeId?: number;

  @ApiPropertyOptional({ description: 'Primary sort by popularity (viewsCount or ordersCount)' })
  @IsOptional()
  @IsString()
  popularSort?: 'viewsCount' | 'ordersCount';
}
