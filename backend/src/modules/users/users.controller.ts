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
  Request,
  ForbiddenException,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UserQueryDto } from './dto/user-query.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('company-employees')
  @ApiOperation({ summary: 'Get all employees of the current user company' })
  async getCompanyEmployees(@Request() req, @Query() query: UserQueryDto) {
    let companyId = req.user.companyId;

    // Fallback: If JWT doesn't have companyId (e.g. session was created before company),
    // fetch fresh data from DB
    if (!companyId) {
      const user = await this.usersService.findOne(req.user.id);
      companyId = user?.companyId;
    }

    if (!companyId) {
      throw new ForbiddenException('User is not associated with any company');
    }
    return this.usersService.findAllEmployeesByCompany(companyId, query);
  }

  @Post('employee')
  @ApiOperation({ summary: 'Create a new employee/admin for the company' })
  async createEmployee(@Request() req, @Body() dto: CreateEmployeeDto) {
    const creatorRole = req.user.role;
    let companyId = req.user.companyId;

    if (!companyId) {
      const user = await this.usersService.findOne(req.user.id);
      companyId = user?.companyId;
    }

    // Only OWNER and ADMIN can create staff
    if (creatorRole !== UserRole.OWNER && creatorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to create staff');
    }

    // Only OWNER can create ADMINS
    if (dto.role === UserRole.ADMIN && creatorRole !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can create administrators');
    }

    if (!companyId) {
      throw new ForbiddenException('User is not associated with any company');
    }

    return this.usersService.createEmployee(dto, companyId);
  }

  @Patch('employee/:id')
  @ApiOperation({ summary: 'Update an employee/admin' })
  async updateEmployee(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    const creatorRole = req.user.role;
    let companyId = req.user.companyId;

    if (!companyId) {
      const user = await this.usersService.findOne(req.user.id);
      companyId = user?.companyId;
    }

    if (creatorRole !== UserRole.OWNER && creatorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to update staff');
    }

    const targetUser = await this.usersService.findOne(id);
    if (!targetUser || targetUser.companyId !== companyId) {
      throw new ForbiddenException('User not found or belongs to another company');
    }

    // ADMIN cannot update another ADMIN or the OWNER
    if (
      creatorRole === UserRole.ADMIN &&
      (targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.OWNER)
    ) {
      throw new ForbiddenException('Administrators cannot update other administrators or owners');
    }

    // Only OWNER can promote someone to ADMIN
    if (dto.role === UserRole.ADMIN && creatorRole !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can promote users to administrators');
    }

    return this.usersService.updateEmployee(id, dto);
  }

  @Delete('employee/:id')
  @ApiOperation({ summary: 'Delete an employee/admin' })
  async removeEmployee(@Request() req, @Param('id', ParseIntPipe) id: number) {
    const creatorRole = req.user.role;
    let companyId = req.user.companyId;

    if (!companyId) {
      const user = await this.usersService.findOne(req.user.id);
      companyId = user?.companyId;
    }

    if (creatorRole !== UserRole.OWNER && creatorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to delete staff');
    }

    const targetUser = await this.usersService.findOne(id);
    if (!targetUser || targetUser.companyId !== companyId) {
      throw new ForbiddenException('User not found or belongs to another company');
    }

    // ADMIN cannot delete another ADMIN or the OWNER
    if (
      creatorRole === UserRole.ADMIN &&
      (targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.OWNER)
    ) {
      throw new ForbiddenException('Administrators cannot delete other administrators or owners');
    }

    return this.usersService.remove(id);
  }
}
