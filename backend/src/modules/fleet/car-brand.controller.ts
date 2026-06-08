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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CarBrandService, CreateCarBrandDto } from './car-brand.service';

@ApiTags('Fleet')
@Controller('car-brands')
export class CarBrandController {
  constructor(private readonly brandService: CarBrandService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new car brand' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The brand has been successfully created.',
  })
  create(@Body() createDto: CreateCarBrandDto) {
    return this.brandService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all car brands' })
  findAll() {
    return this.brandService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a car brand by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a car brand' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreateCarBrandDto>) {
    return this.brandService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a car brand' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.remove(id);
  }
}
