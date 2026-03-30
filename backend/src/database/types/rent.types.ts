import { Optional } from 'sequelize';
import { RentStatus } from '../../enums/rent-status.enum';

export interface RentAttributes {
  id: number;
  clientId: number;
  carId: string;
  employeeId?: number;
  start_date: Date | string;
  end_date: Date | string;
  total_amount: string;
  status: RentStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RentCreationAttributes
  extends Optional<RentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type RentUpdateAttributes = Partial<RentCreationAttributes>;
