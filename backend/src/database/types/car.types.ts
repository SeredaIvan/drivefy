import { Optional } from 'sequelize';
import { CarStatus } from '../../enums/car-status.enum';

export interface CarAttributes {
  id: string;
  brandId: number;
  modelId: number;
  companyId: number;
  insuranceId: number;
  year: number;
  licensePlate: string;
  typeId: number;
  pickupPointId: number;
  dailyPrice: string;
  status: CarStatus;
  engineCapacity: number;
  viewsCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CarCreationAttributes
  extends Optional<
    CarAttributes,
    | 'id'
    | 'viewsCount'
    | 'createdAt'
    | 'updatedAt'
  > {}

export type CarUpdateAttributes = Partial<CarCreationAttributes>;
