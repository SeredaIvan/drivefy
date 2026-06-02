import { Optional } from 'sequelize';
import { PaymentEnum } from '../../enums/payment-enum.enum';
import { PaymentStatus } from '../../enums/payment-status.enum';
import { IPaymentDetails } from '@common/types';

export interface PaymentAttributes {
  id: number;
  rentalId: number;
  pickupPointId?: number;
  payment_date: Date;
  amount: string;
  currency: string;
  method: PaymentEnum;
  status: PaymentStatus | string;
  externalId?: string;
  orderId?: string;
  paymentDetails?: IPaymentDetails;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PaymentCreationAttributes extends Optional<
  PaymentAttributes,
  'id' | 'pickupPointId' | 'createdAt' | 'updatedAt'
> {}

export type PaymentUpdateAttributes = Partial<PaymentCreationAttributes>;
