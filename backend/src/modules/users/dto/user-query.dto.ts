import { IsOptional, IsEnum } from 'class-validator';
import { UserRole } from '../../../enums/user-role.enum';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UserQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: UserRole, description: 'Filter by user role' })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
