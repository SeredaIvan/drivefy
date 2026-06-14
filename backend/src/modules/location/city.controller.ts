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
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CityService, CreateCityDto } from './city.service';

@ApiTags('Cities')
@Controller('cities')
export class CityController {
  constructor(private readonly cityService: CityService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new city' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The city has been successfully created.',
  })
  create(@Body() createCityDto: CreateCityDto) {
    return this.cityService.create(createCityDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all cities' })
  findAll() {
    return this.cityService.findAll();
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get most popular cities' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findPopular(@Query('limit') limit?: number) {
    return this.cityService.findPopular(limit ? Number(limit) : 10);
  }

  @Get('count')
  @ApiOperation({ summary: 'Get total city count' })
  async count() {
    return { count: await this.cityService.count() };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a city by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.cityService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a city' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCityDto: Partial<CreateCityDto>) {
    return this.cityService.update(id, updateCityDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a city' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.cityService.remove(id);
  }
}
