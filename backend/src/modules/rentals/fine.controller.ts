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
import { FineService, CreateFineDto, UpdateFineDto } from './fine.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

@ApiTags('Rentals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE)
@Controller('fines')
export class FineController {
  constructor(private readonly fineService: FineService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new fine' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'The fine has been created.' })
  create(@Body() createDto: CreateFineDto, @CurrentUser() user: AuthUser) {
    return this.fineService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get fines, optionally filtered by rental' })
  findAll(@CurrentUser() user: AuthUser, @Query('rentalId') rentalId?: string) {
    if (rentalId) {
      return this.fineService.findByRental(Number(rentalId), user);
    }
    return this.fineService.findAllForCompany(user);
  }

  @Get('company')
  @ApiOperation({ summary: 'Get all fines for the staff member company' })
  findCompany(@CurrentUser() user: AuthUser) {
    return this.fineService.findAllForCompany(user);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get the audit history for a fine' })
  getHistory(@Param('id', ParseIntPipe) id: number) {
    return this.fineService.getHistory(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a fine by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fineService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a fine' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateFineDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.fineService.update(id, updateDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a fine' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.fineService.remove(id, user);
  }
}
