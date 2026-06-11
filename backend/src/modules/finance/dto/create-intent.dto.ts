import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateIntentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  carId: string;

  @ApiProperty({ example: '2026-06-10T10:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({ example: '2026-06-12T10:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  pickupPointId?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Pay for an existing confirmed reservation (manual-confirmation flow)',
  })
  @IsInt()
  @IsOptional()
  rentalId?: number;
}
