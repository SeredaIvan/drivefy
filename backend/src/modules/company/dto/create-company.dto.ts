import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsIBAN,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PayoutMethod } from '@common/enums';

export class CreateCompanyDto {
  @ApiProperty({ example: 'Drivefy Global' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'https://logo.url' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  logoUrl?: string;

  @ApiPropertyOptional({ example: '123 Enterprise Dr' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  address?: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'info@drivefy.com' })
  @IsEmail()
  @IsOptional()
  @MaxLength(180)
  email?: string;

  @ApiPropertyOptional({
    enum: PayoutMethod,
    example: PayoutMethod.CARD,
    description: 'Which payout detail the company provided: card or IBAN.',
  })
  @IsEnum(PayoutMethod)
  @IsOptional()
  payoutMethod?: PayoutMethod;

  @ApiPropertyOptional({
    example: '4242 4242 4242 4242',
    description: 'Card the rental subtotal is paid out to (manual settlement).',
  })
  @IsString()
  @IsOptional()
  @MaxLength(32)
  payoutCardNumber?: string;

  @ApiPropertyOptional({
    example: 'UA213223130000026007233566001',
    description: 'IBAN the rental subtotal is paid out to (manual settlement).',
  })
  @IsIBAN()
  @IsOptional()
  payoutIban?: string;

  @ApiPropertyOptional({ example: 'IVAN PETRENKO' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  payoutCardHolder?: string;
}
