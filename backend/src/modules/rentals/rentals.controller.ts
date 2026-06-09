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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { RentalsService } from './rentals.service';
import { CreateRentDto } from './dto/create-rent.dto';
import { UpdateRentDto } from './dto/update-rent.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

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

  @Post()
  @ApiOperation({
    summary: 'Create a new rental',
    description: 'Creates a new rental record and updates car status to RENTED.',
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
  @ApiOperation({
    summary: 'Get a rental by id',
    description: 'Returns a single rental record by its ID.',
  })
  @ApiParam({ name: 'id', description: 'Rental ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The found rental record.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rental not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.findOne(id);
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
