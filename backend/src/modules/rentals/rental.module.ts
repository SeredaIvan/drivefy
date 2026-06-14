import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Rental } from '../../models/rental.model';
import { Fine } from '../../models/fine.model';
import { FineHistory } from '../../models/fine-history.model';
import { Review } from '../../models/review.model';
import { Car } from '../../models/car.model';
import { RentalsService } from './rentals.service';
import { FineService } from './fine.service';
import { ReviewService } from './review.service';
import { RentalsController } from './rentals.controller';
import { FineController } from './fine.controller';
import { ReviewController } from './review.controller';
import { FleetModule } from '../fleet/fleet.module';

@Module({
  imports: [SequelizeModule.forFeature([Rental, Fine, FineHistory, Review, Car]), FleetModule],
  providers: [RentalsService, FineService, ReviewService],
  controllers: [RentalsController, FineController, ReviewController],
  exports: [RentalsService, FineService, ReviewService],
})
export class RentalModule {}
