import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsEnum, Min, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { RentStatus } from '../../../enums/rent-status.enum';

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

  @ApiPropertyOptional({ enum: RentStatus, description: 'Filter by status' })
  @IsOptional()
  @IsEnum(RentStatus)
  status?: RentStatus;

  @ApiPropertyOptional({ description: 'Filter by payment status' })
  @IsOptional()
  @Type(() => Boolean)
  isPaid?: boolean;
}
