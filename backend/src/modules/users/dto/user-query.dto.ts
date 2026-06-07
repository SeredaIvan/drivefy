import { UserRole } from '@common/enums';
import { IsOptional, IsEnum } from 'class-validator';

import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UserQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: UserRole, description: 'Filter by user role' })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
