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
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewService, CreateReviewDto } from './review.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';
import { RentalsService } from './rentals.service';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { RentalStatus } from '@common/enums';

@ApiTags('Rentals')
@Controller('reviews')
export class ReviewController {
  constructor(
    private readonly reviewService: ReviewService,
    private readonly rentalsService: RentalsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new review (requires completed rental)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The review has been successfully created.',
  })
  async create(@Body() createDto: CreateReviewDto, @CurrentUser() user: AuthUser) {
    if (createDto.rentalId) {
      const rental = await this.rentalsService.findOne(createDto.rentalId);
      if (rental.clientId !== user.id) {
        throw new ForbiddenException('This rental does not belong to you');
      }
      if (rental.status !== RentalStatus.COMPLETED) {
        throw new ForbiddenException('Rental must be completed before leaving a review');
      }
    } else {
      const query = Object.assign(new FindRentsQueryDto(), {
        clientId: user.id,
        carId: createDto.carId,
        status: RentalStatus.COMPLETED,
      });
      const completed = await this.rentalsService.findAll(query);
      if (!completed.items.length) {
        throw new ForbiddenException(
          'You must complete a rental for this car before leaving a review',
        );
      }
    }

    return this.reviewService.create(createDto, user.id);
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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a review (owner only)' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: Partial<CreateReviewDto>,
    @CurrentUser() user: AuthUser,
  ) {
    const review = await this.reviewService.findOne(id);
    if (review.createdBy !== user.id) {
      throw new ForbiddenException('You can only edit your own reviews');
    }
    return this.reviewService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a review (owner only)' })
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    const review = await this.reviewService.findOne(id);
    if (review.createdBy !== user.id) {
      throw new ForbiddenException('You can only delete your own reviews');
    }
    return this.reviewService.remove(id);
  }
}
