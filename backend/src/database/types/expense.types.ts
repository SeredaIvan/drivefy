import { Optional } from 'sequelize';
import { ExpenseCategory } from '@common/enums';

export interface ExpenseAttributes {
  id: number;
  carId: string;
  rentalId?: number | null;
  category: ExpenseCategory;
  description?: string | null;
  amount: string;
  date: Date;
  createdBy?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ExpenseCreationAttributes extends Optional<
  ExpenseAttributes,
  'id' | 'rentalId' | 'description' | 'createdBy' | 'date' | 'createdAt' | 'updatedAt'
> {}

export type ExpenseUpdateAttributes = Partial<ExpenseCreationAttributes>;
