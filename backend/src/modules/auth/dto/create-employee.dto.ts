import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, IsOptional, IsInt, MinLength, IsDateString } from 'class-validator';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'employee@example.com' })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(100)
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Jane' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Smith' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @ApiProperty({ example: 'Manager' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  position: string;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  pickupPointId?: number;

  @ApiProperty({ example: '2023-01-01', required: false })
  @IsDateString()
  @IsOptional()
  hireDate?: string;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  userId?: number;
}
