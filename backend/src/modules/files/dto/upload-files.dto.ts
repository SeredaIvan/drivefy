import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadFilesDto {
  @ApiProperty({
    description: 'The entity associated with the uploaded files (e.g., cars, users, reviews)',
    example: 'cars',
  })
  @IsString()
  @IsNotEmpty()
  entity: string;
}
