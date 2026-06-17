import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Car } from '../../models/car.model';
import { Rental } from '../../models/rental.model';
import { Review } from '../../models/review.model';
import { Expense } from '../../models/expense.model';
import { User } from '../../models/user.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { StatisticsService } from './statistics.service';
import { StatisticsController } from './statistics.controller';

@Module({
  imports: [SequelizeModule.forFeature([Car, Rental, Review, Expense, User, CarBrand, CarModel])],
  providers: [StatisticsService],
  controllers: [StatisticsController],
})
export class StatisticsModule {}
