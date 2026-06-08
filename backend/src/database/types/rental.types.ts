import { RentalStatus } from '@common/enums';
import { Optional } from 'sequelize';

export interface RentalAttributes {
  id: number;
  clientId: number;
  carId: string;
  employeeId?: number;
  start_date: Date | string;
  end_date: Date | string;
  total_amount: string;
  status: RentalStatus;
  isPaid: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RentalCreationAttributes extends Optional<
  RentalAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type RentalUpdateAttributes = Partial<RentalCreationAttributes>;
