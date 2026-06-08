import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TransmissionTypeService } from './transmission-type.service';

@ApiTags('Cars')
@Controller('transmission-types')
export class TransmissionTypeController {
  constructor(private readonly transmissionTypeService: TransmissionTypeService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transmission types' })
  findAll() {
    return this.transmissionTypeService.findAll();
  }
}
