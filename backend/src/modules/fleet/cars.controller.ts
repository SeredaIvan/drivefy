import { CarStatus } from '@common/enums';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CarsService } from './cars.service';
import { PriceCalculatorService } from './price-calculator.service';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { FindCarsQueryDto } from './dto/find-cars-query.dto';

@ApiTags('Cars')
@Controller('cars')
export class CarsController {
  constructor(
    private readonly carsService: CarsService,
    private readonly priceCalculatorService: PriceCalculatorService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new car',
    description: 'Creates a new car record in the system.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The car has been successfully created.',
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input data.' })
  create(@Body() createCarDto: CreateCarDto) {
    console.log('Received CreateCarDto:', JSON.stringify(createCarDto, null, 2));
    return this.carsService.create(createCarDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all cars with pagination and filtering',
    description:
      'Returns a paginated list of cars. Supports filtering by brand, model, license plate, status, car type, and pickup point.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Paginated list of cars.' })
  findAll(@Query() query: FindCarsQueryDto) {
    return this.carsService.findAll(query);
  }

  @Get('popular/city/:cityId')
  @ApiOperation({
    summary: 'Get popular cars by city',
    description:
      'Returns cars in a specific city, sorted by pickup point popularity and then by car popularity.',
  })
  @ApiParam({ name: 'cityId', description: 'City ID' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findPopularByCity(
    @Param('cityId', ParseIntPipe) cityId: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.carsService.findPopularByCity(cityId, limit);
  }

  @Get('count')
  @ApiOperation({
    summary: 'Get total car count',
    description: 'Returns the total number of cars in the catalog.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Total car count.' })
  async count() {
    return { count: await this.carsService.count() };
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a car by id',
    description: 'Returns a single car record by its UUID.',
  })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The car record was found and returned.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Car with given UUID not found.' })
  findOne(@Param('id') id: string) {
    return this.carsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a car',
    description: 'Updates an existing car record by its UUID.',
  })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The car has been successfully updated.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Car not found.' })
  update(@Param('id') id: string, @Body() updateCarDto: UpdateCarDto) {
    console.log(`Updating car ${id} with:`, JSON.stringify(updateCarDto, null, 2));
    return this.carsService.update(id, updateCarDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a car', description: 'Deletes a car record by its UUID.' })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'The car has been successfully deleted.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Car not found.' })
  remove(@Param('id') id: string) {
    return this.carsService.remove(id);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Update car status',
    description: 'Updates the status of an existing car.',
  })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The car status has been successfully updated.',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Car not found.' })
  updateStatus(@Param('id') id: string, @Body('status') status: CarStatus) {
    return this.carsService.updateStatus(id, status);
  }

  @Get(':id/price-preview')
  @ApiOperation({
    summary: 'Preview rental price for a car',
    description:
      'Returns the price breakdown (subtotal, commission, total) for renting the car for the given number of days.',
  })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiQuery({ name: 'days', required: true, type: Number, description: 'Number of rental days' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Price breakdown.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid days value.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Car not found.' })
  pricePreview(
    @Param('id') id: string,
    @Query('days', new DefaultValuePipe(1), ParseIntPipe) days: number,
  ) {
    return this.priceCalculatorService.calculateRentalPrice(id, days);
  }

  @Post(':id/view')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Increment car view count' })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'View count incremented.' })
  trackView(@Param('id') id: string) {
    return this.carsService.incrementViewCount(id);
  }

  @Get(':id/disabled-ranges')
  @ApiOperation({
    summary: 'Get disabled date ranges for a car',
    description:
      'Returns an array of date ranges (rentals and maintenance) when the car is unavailable.',
  })
  @ApiParam({ name: 'id', description: 'Car UUID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Array of disabled date ranges.',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Car not found.' })
  getDisabledRanges(@Param('id') id: string) {
    return this.carsService.getDisabledRanges(id);
  }
}
