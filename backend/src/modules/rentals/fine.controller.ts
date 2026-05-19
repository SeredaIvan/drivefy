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
import { FineService, CreateFineDto } from './fine.service';

@ApiTags('Rentals')
@Controller('fines')
export class FineController {
  constructor(private readonly fineService: FineService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new fine' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The fine has been successfully created.',
  })
  create(@Body() createDto: CreateFineDto) {
    return this.fineService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all fines' })
  findAll() {
    return this.fineService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a fine by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fineService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a fine' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreateFineDto>) {
    return this.fineService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a fine' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fineService.remove(id);
  }
}
