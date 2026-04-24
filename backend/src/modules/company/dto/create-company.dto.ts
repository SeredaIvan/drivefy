import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";
import {IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength} from "class-validator";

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
}