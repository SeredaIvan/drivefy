import { PaymentStatus, PaymentEnum } from '@common/enums';
import { Optional } from 'sequelize';

import { IPaymentDetails } from '@common/types';

export interface PaymentAttributes {
  id: number;
  rentalId?: number;
  userId?: number;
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
  userPaymentMethodId?: number;
  stripePaymentIntentId?: string;
  stripeChargeId?: string;
  subtotalAmount?: string;
  commissionAmount?: string;
  totalAmount?: string;
  paidAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PaymentCreationAttributes extends Optional<
  PaymentAttributes,
  | 'id'
  | 'rentalId'
  | 'userId'
  | 'pickupPointId'
  | 'externalId'
  | 'orderId'
  | 'paymentDetails'
  | 'description'
  | 'userPaymentMethodId'
  | 'stripePaymentIntentId'
  | 'stripeChargeId'
  | 'subtotalAmount'
  | 'commissionAmount'
  | 'totalAmount'
  | 'paidAt'
  | 'createdAt'
  | 'updatedAt'
> {}

export type PaymentUpdateAttributes = Partial<PaymentCreationAttributes>;
