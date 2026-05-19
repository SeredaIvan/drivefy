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
import { PickupPointService, CreatePickupPointDto } from './pickup-point.service';

@ApiTags('PickupPoints')
@Controller('pickup-points')
export class PickupPointController {
  constructor(private readonly pickupPointService: PickupPointService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new pickup point' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The pickup point has been successfully created.',
  })
  create(@Body() createPickupPointDto: CreatePickupPointDto) {
    return this.pickupPointService.create(createPickupPointDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all pickup points' })
  findAll() {
    return this.pickupPointService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a pickup point by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pickupPointService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a pickup point' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePickupPointDto: Partial<CreatePickupPointDto>,
  ) {
    return this.pickupPointService.update(id, updatePickupPointDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a pickup point' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pickupPointService.remove(id);
  }
}
