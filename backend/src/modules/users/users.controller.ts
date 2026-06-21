import { UserRole } from '@common/enums';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserQueryDto } from './dto/user-query.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private resolveCompanyId(user: AuthUser): number {
    if (!user.companyId) {
      throw new ForbiddenException('User is not associated with any company');
    }
    return user.companyId;
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update the authenticated user profile' })
  async updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Get('company-employees')
  @ApiOperation({ summary: 'Get all employees of the current user company' })
  async getCompanyEmployees(@CurrentUser() user: AuthUser, @Query() query: UserQueryDto) {
    // All staff (including employees) may view the company roster; creating,
    // editing and deleting staff is restricted in the mutation endpoints below.
    const companyId = this.resolveCompanyId(user);
    return this.usersService.findAllEmployeesByCompany(companyId, query);
  }

  @Post('employee')
  @ApiOperation({ summary: 'Create a new employee/admin for the company' })
  async createEmployee(@CurrentUser() user: AuthUser, @Body() dto: CreateEmployeeDto) {
    if (user.role !== UserRole.OWNER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to create staff');
    }
    if (dto.role === UserRole.ADMIN && user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can create administrators');
    }
    const companyId = this.resolveCompanyId(user);
    return this.usersService.createEmployee(dto, companyId);
  }

  @Patch('employee/:id')
  @ApiOperation({ summary: 'Update an employee/admin' })
  async updateEmployee(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    if (user.role !== UserRole.OWNER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to update staff');
    }
    const companyId = this.resolveCompanyId(user);
    const targetUser = await this.usersService.findOne(id);
    if (!targetUser || targetUser.companyId !== companyId) {
      throw new ForbiddenException('User not found or belongs to another company');
    }
    if (
      user.role === UserRole.ADMIN &&
      (targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.OWNER)
    ) {
      throw new ForbiddenException('Administrators cannot update other administrators or owners');
    }
    if (dto.role === UserRole.ADMIN && user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can promote users to administrators');
    }
    return this.usersService.updateEmployee(id, dto);
  }

  @Delete('employee/:id')
  @ApiOperation({ summary: 'Delete an employee/admin' })
  async removeEmployee(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    if (user.role !== UserRole.OWNER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to delete staff');
    }
    const companyId = this.resolveCompanyId(user);
    const targetUser = await this.usersService.findOne(id);
    if (!targetUser || targetUser.companyId !== companyId) {
      throw new ForbiddenException('User not found or belongs to another company');
    }
    if (
      user.role === UserRole.ADMIN &&
      (targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.OWNER)
    ) {
      throw new ForbiddenException('Administrators cannot delete other administrators or owners');
    }
    return this.usersService.remove(id);
  }
}
