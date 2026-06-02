import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsEnum,
  IsNumberString,
  IsDateString,
  IsUUID,
} from 'class-validator';
import { RentStatus } from '../../../enums/rent-status.enum';

export class CreateRentDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  clientId: number;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  carId: string;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  employeeId?: number;

  @ApiProperty({ example: '2023-10-01' })
  @IsDateString()
  @IsNotEmpty()
  start_date: string;

  @ApiProperty({ example: '2023-10-05' })
  @IsDateString()
  @IsNotEmpty()
  end_date: string;

  @ApiProperty({ example: '250.00' })
  @IsNumberString()
  @IsNotEmpty()
  total_amount: string;

  @ApiProperty({ enum: RentStatus, example: RentStatus.ACTIVE })
  @IsEnum(RentStatus)
  @IsNotEmpty()
  status: RentStatus;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  isPaid?: boolean;
}
