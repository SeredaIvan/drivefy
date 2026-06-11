import { CarStatus } from '@common/enums';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsInt,
  IsEnum,
  IsNumberString,
  IsOptional,
  IsNumber,
  IsDate,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCarDto {
  @ApiPropertyOptional({ example: 'Toyota' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  brand?: string;

  @ApiPropertyOptional({ example: 'Camry' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  model?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  brandId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  modelId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  companyId: number;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  insuranceId?: number;

  @ApiProperty({ example: 2022 })
  @IsInt()
  @IsNotEmpty()
  year: number;

  @ApiProperty({ example: 'AA1234BB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  licensePlate: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  typeId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  pickupPointId: number;

  @ApiProperty({ example: '50.00' })
  @IsNumberString()
  @IsNotEmpty()
  dailyPrice: string;

  @ApiProperty({ enum: CarStatus, example: CarStatus.AVAILABLE })
  @IsEnum(CarStatus)
  @IsNotEmpty()
  status: CarStatus;

  @ApiPropertyOptional({ example: 2.0 })
  @IsNumber()
  @IsOptional()
  engineCapacity?: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  fuelTypeId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  transmissionTypeId: number;

  @ApiProperty({ example: 5, description: 'Number of seats in the car' })
  @IsInt()
  @IsNotEmpty()
  seatsCount: number;

  @ApiPropertyOptional({ example: 'Black', description: 'Color of the car' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  color?: string;

  @ApiPropertyOptional({ example: 50000 })
  @IsInt()
  @IsOptional()
  mileage?: number;

  @ApiPropertyOptional({ example: 60000 })
  @IsInt()
  @IsOptional()
  nextMaintenanceMileage?: number;

  @ApiPropertyOptional({ example: '2024-12-31' })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  nextMaintenanceDate?: Date;

  @ApiPropertyOptional({ example: 'AXA' })
  @IsString()
  @IsOptional()
  insuranceCompanyName?: string;

  @ApiPropertyOptional({ example: 'POL-123' })
  @IsString()
  @IsOptional()
  insurancePolicyNumber?: string;

  @ApiPropertyOptional({ example: '2025-12-31' })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  insuranceExpiryDate?: Date;

  @ApiPropertyOptional({ example: '/uploads/cars/2026/06/file.webp' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: ['/uploads/cars/img1.webp', '/uploads/cars/img2.webp'] })
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @ApiPropertyOptional({
    example: false,
    description: 'Bookings require company confirmation before payment',
  })
  @IsBoolean()
  @IsOptional()
  manualConfirmation?: boolean;
}
