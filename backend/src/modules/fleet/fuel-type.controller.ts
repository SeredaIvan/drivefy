import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { FuelTypeService } from './fuel-type.service';

@ApiTags('Cars')
@Controller('fuel-types')
export class FuelTypeController {
  constructor(private readonly fuelTypeService: FuelTypeService) {}

  @Get()
  @ApiOperation({ summary: 'Get all fuel types' })
  findAll() {
    return this.fuelTypeService.findAll();
  }
}
