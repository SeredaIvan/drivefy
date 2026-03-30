import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Rent } from '../../models/rent.model';
import { RentsService } from './rents.service';
import { RentsController } from './rents.controller';
import { CarsModule } from '../cars/cars.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Rent]),
    CarsModule,
  ],
  providers: [RentsService],
  controllers: [RentsController],
  exports: [RentsService],
})
export class RentsModule {}
