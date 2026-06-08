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
import { MaintenanceService, CreateMaintenanceRecordDto } from './maintenance.service';

@ApiTags('Maintenance')
@Controller('maintenance-records')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new maintenance record' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The record has been successfully created.',
  })
  create(@Body() createDto: CreateMaintenanceRecordDto) {
    return this.maintenanceService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all maintenance records' })
  findAll() {
    return this.maintenanceService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a maintenance record by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a maintenance record' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: Partial<CreateMaintenanceRecordDto>,
  ) {
    return this.maintenanceService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a maintenance record' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceService.remove(id);
  }
}
