import { Optional } from 'sequelize';
import { PaymentEnum } from '../../enums/payment-enum.enum';

export interface PaymentAttributes {
  id: number;
  rentId: number;
  payment_date: Date;
  amount: string;
  method: PaymentEnum;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PaymentCreationAttributes
  extends Optional<PaymentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type PaymentUpdateAttributes = Partial<PaymentCreationAttributes>;
