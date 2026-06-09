import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { City } from '../../models/city.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { Company } from '../../models/company.model';
import { CityService } from './city.service';
import { CityController } from './city.controller';
import { PickupPointService } from './pickup-point.service';
import { PickupPointController } from './pickup-point.controller';
@Module({
  imports: [SequelizeModule.forFeature([City, PickupPoint, Company])],
  providers: [CityService, PickupPointService],
  controllers: [CityController, PickupPointController],
  exports: [CityService, PickupPointService],
})
export class LocationModule {}
