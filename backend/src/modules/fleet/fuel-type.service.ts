import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FuelType } from '../../models/fuel-type.model';

@Injectable()
export class FuelTypeService {
  constructor(
    @InjectModel(FuelType)
    private fuelTypeModel: typeof FuelType,
  ) {}

  async findAll(): Promise<FuelType[]> {
    return this.fuelTypeModel.findAll({ order: [['id', 'ASC']] });
  }
}
