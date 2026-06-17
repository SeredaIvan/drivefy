import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Company } from '../../models/company.model';
import { User } from '../../models/user.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { City } from '../../models/city.model';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [SequelizeModule.forFeature([Company, User, PickupPoint, City]), FilesModule],
  providers: [CompanyService],
  controllers: [CompanyController],
  exports: [CompanyService],
})
export class CompanyModule {}
