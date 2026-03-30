import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsInt, IsEnum, IsNumberString } from 'class-validator';
import { CarStatus } from '../../../enums/car-status.enum';

export class CreateCarDto {
  @ApiProperty({ example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  brand: string;

  @ApiProperty({ example: 'Camry' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  model: string;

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
}
