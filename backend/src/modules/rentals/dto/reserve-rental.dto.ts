import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsDateString, IsUUID } from 'class-validator';

/**
 * Client-facing reservation request. clientId is taken from the JWT, and the
 * total is computed server-side, so the client only supplies car + dates.
 */
export class ReserveRentalDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  carId: string;

  @ApiProperty({ example: '2026-07-01' })
  @IsDateString()
  @IsNotEmpty()
  start_date: string;

  @ApiProperty({ example: '2026-07-05' })
  @IsDateString()
  @IsNotEmpty()
  end_date: string;
}
