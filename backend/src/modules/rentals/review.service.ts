import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Review } from '../../models/review.model';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, IsOptional, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  createdBy: number;

  @ApiProperty({ example: '660e8400-e29b-41d4-a716-446655440001' })
  @IsString()
  @IsNotEmpty()
  carId: string;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  rentalId?: number;

  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  rating: number;

  @ApiPropertyOptional({ example: 'Great car!' })
  @IsString()
  @IsOptional()
  comment?: string;
}

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review)
    private reviewModel: typeof Review,
  ) {}

  async findAll(carId?: string): Promise<Review[]> {
    const where = carId ? { carId } : {};
    return this.reviewModel.findAll({
      where,
      include: { all: true },
      order: [['date', 'DESC']],
    });
  }

  /**
   * Aggregate rating stats for the homepage. `satisfiedPercent` is the share of
   * reviews rated 4 or 5 (out of 5) — i.e. the percentage of satisfied clients.
   */
  async getAverage(): Promise<{ average: number; satisfiedPercent: number }> {
    const total = await this.reviewModel.count();
    if (total === 0) {
      return { average: 0, satisfiedPercent: 0 };
    }

    const sum = (await this.reviewModel.sum('rating')) ?? 0;
    const satisfied = await this.reviewModel.count({ where: { rating: { [Op.gte]: 4 } } });

    return {
      average: Math.round((sum / total) * 10) / 10,
      satisfiedPercent: Math.round((satisfied / total) * 100),
    };
  }

  async findOne(id: number): Promise<Review> {
    const review = await this.reviewModel.findByPk(id, { include: { all: true } });
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    return review;
  }

  async create(dto: CreateReviewDto): Promise<Review> {
    return this.reviewModel.create({
      ...dto,
      date: new Date(),
    } as any);
  }

  async update(id: number, dto: Partial<CreateReviewDto>): Promise<Review> {
    const review = await this.findOne(id);
    return review.update(dto as any);
  }

  async remove(id: number): Promise<void> {
    const review = await this.findOne(id);
    await review.destroy();
  }
}
