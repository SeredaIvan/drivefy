import { RentalStatus } from '@common/enums';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsEnum, Min, IsUUID, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class FindRentsQueryDto {
  @ApiPropertyOptional({ default: 1, description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 30, description: 'Items per page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 30;

  @ApiPropertyOptional({ description: 'Filter by client ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  clientId?: number;

  @ApiPropertyOptional({ description: 'Filter by car UUID' })
  @IsOptional()
  @IsUUID()
  carId?: string;

  @ApiPropertyOptional({ description: 'Filter by company ID (scopes to that company cars)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  companyId?: number;

  @ApiPropertyOptional({ enum: RentalStatus, description: 'Filter by status' })
  @IsOptional()
  @IsEnum(RentalStatus)
  status?: RentalStatus;

  @ApiPropertyOptional({ description: 'Filter by payment status' })
  @IsOptional()
  @Type(() => Boolean)
  isPaid?: boolean;

  @ApiPropertyOptional({
    description: 'Free-text search: rental id, client (name/phone), car (brand/model/plate)',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by',
    enum: ['id', 'start_date', 'end_date', 'total_amount', 'status', 'createdAt'],
  })
  @IsOptional()
  @IsIn(['id', 'start_date', 'end_date', 'total_amount', 'status', 'createdAt'])
  sortBy?: string;

  @ApiPropertyOptional({ description: 'Sort direction', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC';
}
