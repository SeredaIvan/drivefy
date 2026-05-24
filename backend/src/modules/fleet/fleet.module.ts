import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { CarType } from '../../models/car-type.model';
import { Insurance } from '../../models/insurance.model';
import { CarsService } from './cars.service';
import { CarBrandService } from './car-brand.service';
import { CarModelService } from './car-model.service';
import { CarTypeService } from './car-type.service';
import { InsuranceService } from './insurance.service';
import { CarsController } from './cars.controller';
import { CarBrandController } from './car-brand.controller';
import { CarModelController } from './car-model.controller';
import { CarTypeController } from './car-type.controller';
import { InsuranceController } from './insurance.controller';
import { LocationModule } from '../location/location.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Car, CarBrand, CarModel, CarType, Insurance]),
    LocationModule,
  ],
  providers: [CarsService, CarBrandService, CarModelService, CarTypeService, InsuranceService],
  controllers: [
    CarsController,
    CarBrandController,
    CarModelController,
    CarTypeController,
    InsuranceController,
  ],
  exports: [CarsService, CarBrandService, CarModelService, CarTypeService, InsuranceService],
})
export class FleetModule {}
