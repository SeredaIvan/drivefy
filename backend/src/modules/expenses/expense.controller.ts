import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@common/enums';
import { ExpenseService, CreateExpenseDto, UpdateExpenseDto } from './expense.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

@ApiTags('Expenses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE)
@Controller('expenses')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new expense' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'The expense has been created.' })
  create(@Body() createDto: CreateExpenseDto, @CurrentUser() user: AuthUser) {
    return this.expenseService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get expenses, optionally filtered by rental or car' })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('rentalId') rentalId?: string,
    @Query('carId') carId?: string,
  ) {
    if (rentalId) {
      return this.expenseService.findByRental(Number(rentalId), user);
    }
    if (carId) {
      return this.expenseService.findByCar(carId, user);
    }
    return this.expenseService.findAllForCompany(user);
  }

  @Get('company')
  @ApiOperation({ summary: 'Get all expenses for the staff member company' })
  findCompany(@CurrentUser() user: AuthUser) {
    return this.expenseService.findAllForCompany(user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an expense' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateExpenseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.expenseService.update(id, updateDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an expense' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.expenseService.remove(id, user);
  }
}
