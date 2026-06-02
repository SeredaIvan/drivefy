import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { TransmissionType } from '../../models/transmission-type.model';

@Injectable()
export class TransmissionTypeService {
  constructor(
    @InjectModel(TransmissionType)
    private transmissionTypeModel: typeof TransmissionType,
  ) {}

  async findAll(): Promise<TransmissionType[]> {
    return this.transmissionTypeModel.findAll({
      order: [['id', 'ASC']],
    });
  }
}
