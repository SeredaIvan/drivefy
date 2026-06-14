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
import { ReviewService, CreateReviewDto } from './review.service';

@ApiTags('Rentals')
@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The review has been successfully created.',
  })
  create(@Body() createDto: CreateReviewDto) {
    return this.reviewService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reviews' })
  findAll(@Query('carId') carId?: string) {
    return this.reviewService.findAll(carId);
  }

  @Get('average')
  @ApiOperation({
    summary: 'Get aggregate rating stats',
    description: 'Returns the average rating and the percentage of satisfied clients (rating ≥ 4).',
  })
  getAverage() {
    return this.reviewService.getAverage();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a review by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reviewService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a review' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreateReviewDto>) {
    return this.reviewService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.reviewService.remove(id);
  }
}
