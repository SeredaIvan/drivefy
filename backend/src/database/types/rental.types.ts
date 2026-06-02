import { Optional } from 'sequelize';
import { RentStatus } from '../../enums/rent-status.enum';

export interface RentalAttributes {
  id: number;
  clientId: number;
  carId: string;
  employeeId?: number;
  start_date: Date | string;
  end_date: Date | string;
  total_amount: string;
  status: RentStatus;
  isPaid: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RentalCreationAttributes extends Optional<
  RentalAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type RentalUpdateAttributes = Partial<RentalCreationAttributes>;
