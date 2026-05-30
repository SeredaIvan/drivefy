import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { City } from '../../models/city.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { CityService } from './city.service';
import { CityController } from './city.controller';
import { PickupPointService } from './pickup-point.service';
import { PickupPointController } from './pickup-point.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    SequelizeModule.forFeature([City, PickupPoint]),
    UsersModule,
  ],
  providers: [CityService, PickupPointService],
  controllers: [CityController, PickupPointController],
  exports: [CityService, PickupPointService],
})
export class LocationModule {}
