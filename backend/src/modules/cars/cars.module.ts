import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Car } from '../../models/car.model';
import { CarsService } from './cars.service';
import { CarsController } from './cars.controller';

@Module({
  imports: [SequelizeModule.forFeature([Car])],
  providers: [CarsService],
  controllers: [CarsController],
  exports: [CarsService],
})
export class CarsModule {}
