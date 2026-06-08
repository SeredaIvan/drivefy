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
import { CarTypeService, CreateCarTypeDto } from './car-type.service';

@ApiTags('Fleet')
@Controller('car-types')
export class CarTypeController {
  constructor(private readonly typeService: CarTypeService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new car type' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The type has been successfully created.',
  })
  create(@Body() createDto: CreateCarTypeDto) {
    return this.typeService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all car types' })
  findAll() {
    return this.typeService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a car type by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.typeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a car type' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreateCarTypeDto>) {
    return this.typeService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a car type' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.typeService.remove(id);
  }
}
