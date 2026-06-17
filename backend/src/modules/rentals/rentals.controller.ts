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
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@common/enums';
import { RentalsService } from './rentals.service';
import { CreateRentDto } from './dto/create-rent.dto';
import { UpdateRentDto } from './dto/update-rent.dto';
import { ReserveRentalDto } from './dto/reserve-rental.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

const STAFF_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE] as const;

@ApiTags('Rentals')
@Controller('rentals')
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get the current user rentals',
    description: 'Returns the authenticated user own rentals (paginated, with car details).',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Paginated list of the user rentals.' })
  findMy(@CurrentUser() user: AuthUser, @Query() query: FindRentsQueryDto) {
    return this.rentalsService.findMy(user.id, query);
  }

  @Get('company')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...STAFF_ROLES)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get rentals for the current staff member company',
    description: 'Returns rentals scoped to the authenticated staff member company.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Paginated list of company rentals.' })
  findCompany(@CurrentUser() user: AuthUser, @Query() query: FindRentsQueryDto) {
    return this.rentalsService.findAll({ ...query, companyId: user.companyId });
  }

  @Post('reserve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Reserve a car that requires manual confirmation',
    description:
      'Creates an unpaid PENDING reservation. The client pays only after the company confirms.',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Reservation created.' })
  reserve(@CurrentUser() user: AuthUser, @Body() dto: ReserveRentalDto) {
    return this.rentalsService.reserve(user.id, dto);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new rental',
    description: 'Creates a new rental record.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The rental has been successfully created.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Car is not available for rent or invalid input.',
  })
  create(@Body() createRentDto: CreateRentDto) {
    return this.rentalsService.create(createRentDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all rentals with pagination and filtering',
    description:
      'Returns a paginated list of rentals. Supports filtering by client ID, car UUID, and status.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Paginated list of rentals.' })
  findAll(@Query() query: FindRentsQueryDto) {
    return this.rentalsService.findAll(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a rental by id',
    description:
      'Returns the rental only if the requester is the client, belongs to the car company, or is an admin.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The found rental record.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rental not found.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Access denied.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.findOneForUser(id, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a rental', description: 'Updates an existing rental record.' })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The updated rental record.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rental not found.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateRentDto: UpdateRentDto) {
    return this.rentalsService.update(id, updateRentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a rental', description: 'Deletes a rental record.' })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The rental has been successfully deleted.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rental not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.remove(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({
    summary: 'Cancel a rental',
    description: 'Cancels an active rental and returns the car to AVAILABLE status.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The rental has been successfully cancelled.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot cancel rental with current status.',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rental not found.' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.cancel(id);
  }

  @Patch(':id/confirm')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...STAFF_ROLES)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Confirm a reservation (manual-confirmation cars)',
    description: 'Marks a reservation as confirmed so the client can pay.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  confirm(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.confirmReservation(id, user);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...STAFF_ROLES)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Reject a reservation',
    description: 'Cancels a reservation and frees the dates.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  reject(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.rejectReservation(id, user);
  }

  @Patch(':id/issue')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...STAFF_ROLES)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Issue (hand over) the car',
    description: 'Transitions AWAITING_PICKUP -> ACTIVE and sets the car to RENTED.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  issue(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.issueCar(id, user);
  }

  @Patch(':id/return')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...STAFF_ROLES)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Accept the car back',
    description: 'Transitions ACTIVE -> COMPLETED and sets the car to AVAILABLE.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  returnCar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.returnCar(id, user);
  }

  @Patch(':id/complete')
  @ApiOperation({
    summary: 'Complete a rental',
    description: 'Completes an active rental and returns the car to AVAILABLE status.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The rental has been successfully completed.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot complete rental with current status.',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rental not found.' })
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.complete(id);
  }
}
