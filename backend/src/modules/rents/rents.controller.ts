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
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { RentsService } from './rents.service';
import { CreateRentDto } from './dto/create-rent.dto';
import { UpdateRentDto } from './dto/update-rent.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';

@ApiTags('Rents')
@Controller('rents')
export class RentsController {
  constructor(private readonly rentsService: RentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new rent', description: 'Creates a new rent record and updates car status to RENTED.' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'The rent has been successfully created.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Car is not available for rent or invalid input.' })
  create(@Body() createRentDto: CreateRentDto) {
    return this.rentsService.create(createRentDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all rents with pagination and filtering', 
    description: 'Returns a paginated list of rents. Supports filtering by client ID, car UUID, and status.' 
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Paginated list of rents.' })
  findAll(@Query() query: FindRentsQueryDto) {
    return this.rentsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a rent by id', description: 'Returns a single rent record by its ID.' })
  @ApiParam({ name: 'id', description: 'Rent ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The found rent record.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rent not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a rent', description: 'Updates an existing rent record.' })
  @ApiParam({ name: 'id', description: 'Rent ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The updated rent record.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rent not found.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateRentDto: UpdateRentDto) {
    return this.rentsService.update(id, updateRentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a rent', description: 'Deletes a rent record.' })
  @ApiParam({ name: 'id', description: 'Rent ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The rent has been successfully deleted.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rent not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rentsService.remove(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a rent', description: 'Cancels an active rent and returns the car to AVAILABLE status.' })
  @ApiParam({ name: 'id', description: 'Rent ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The rent has been successfully cancelled.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Cannot cancel rent with current status.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rent not found.' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.rentsService.cancel(id);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete a rent', description: 'Completes an active rent and returns the car to AVAILABLE status.' })
  @ApiParam({ name: 'id', description: 'Rent ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The rent has been successfully completed.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Cannot complete rent with current status.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Rent not found.' })
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.rentsService.complete(id);
  }
}
