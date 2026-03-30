import { Optional } from 'sequelize';
import { CarStatus } from '../../enums/car-status.enum';

export interface CarAttributes {
  id: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  typeId: number;
  pickupPointId: number;
  dailyPrice: string;
  status: CarStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CarCreationAttributes
  extends Optional<CarAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type CarUpdateAttributes = Partial<CarCreationAttributes>;
