import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsBoolean, IsOptional, IsInt } from 'class-validator';

export class CreatePickupPointDto {
  @ApiProperty({ example: 'Main Salon' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  address: string;

  @ApiProperty({ example: '+380000000001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  @IsOptional()
  isSalon?: boolean = false;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  cityId?: number;

  @ApiPropertyOptional({ example: 'Kyiv' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  cityName?: string;

  @ApiPropertyOptional({ example: '50.4501, 30.5234' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  mapLocation?: string;
}
