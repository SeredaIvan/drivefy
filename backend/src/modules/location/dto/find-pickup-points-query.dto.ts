import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { ApiBooleanQuery } from '../../../common/decorators/query.decorators';

export class FindPickupPointsQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by city name' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiBooleanQuery('Filter by isSalon status')
  isSalon?: boolean;
}
