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
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CarModelService, CreateCarModelDto } from './car-model.service';

@ApiTags('Fleet')
@Controller('car-models')
export class CarModelController {
  constructor(private readonly modelService: CarModelService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new car model' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The model has been successfully created.',
  })
  create(@Body() createDto: CreateCarModelDto) {
    return this.modelService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all car models' })
  findAll(@Query('brandId') brandId?: string) {
    return this.modelService.findAll(brandId ? parseInt(brandId, 10) : undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a car model by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.modelService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a car model' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreateCarModelDto>) {
    return this.modelService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a car model' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.modelService.remove(id);
  }
}
