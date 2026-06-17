import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { CarType } from '../../models/car-type.model';
import { Insurance } from '../../models/insurance.model';
import { FuelType } from '../../models/fuel-type.model';
import { TransmissionType } from '../../models/transmission-type.model';
import { CarsService } from './cars.service';
import { PriceCalculatorService } from './price-calculator.service';
import { CarBrandService } from './car-brand.service';
import { CarModelService } from './car-model.service';
import { CarTypeService } from './car-type.service';
import { InsuranceService } from './insurance.service';
import { FuelTypeService } from './fuel-type.service';
import { TransmissionTypeService } from './transmission-type.service';
import { CarsController } from './cars.controller';
import { CarBrandController } from './car-brand.controller';
import { CarModelController } from './car-model.controller';
import { CarTypeController } from './car-type.controller';
import { InsuranceController } from './insurance.controller';
import { FuelTypeController } from './fuel-type.controller';
import { TransmissionTypeController } from './transmission-type.controller';
import { LocationModule } from '../location/location.module';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [
    SequelizeModule.forFeature([
      Car,
      CarBrand,
      CarModel,
      CarType,
      Insurance,
      FuelType,
      TransmissionType,
    ]),
    LocationModule,
    FilesModule,
  ],
  providers: [
    CarsService,
    PriceCalculatorService,
    CarBrandService,
    CarModelService,
    CarTypeService,
    InsuranceService,
    FuelTypeService,
    TransmissionTypeService,
  ],
  controllers: [
    CarsController,
    CarBrandController,
    CarModelController,
    CarTypeController,
    InsuranceController,
    FuelTypeController,
    TransmissionTypeController,
  ],
  exports: [
    CarsService,
    PriceCalculatorService,
    CarBrandService,
    CarModelService,
    CarTypeService,
    InsuranceService,
    FuelTypeService,
    TransmissionTypeService,
  ],
})
export class FleetModule {}
