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
import { InsuranceService, CreateInsuranceDto } from './insurance.service';

@ApiTags('Fleet')
@Controller('insurances')
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new insurance' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The insurance has been successfully created.',
  })
  create(@Body() createDto: CreateInsuranceDto) {
    return this.insuranceService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all insurances' })
  findAll() {
    return this.insuranceService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an insurance by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.insuranceService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an insurance' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreateInsuranceDto>) {
    return this.insuranceService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an insurance' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.insuranceService.remove(id);
  }
}
