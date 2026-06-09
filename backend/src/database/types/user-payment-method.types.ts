import { Optional } from 'sequelize';

export interface UserPaymentMethodAttributes {
  id: number;
  userId: number;
  stripeCustomerId: string;
  stripePaymentMethodId: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserPaymentMethodCreationAttributes
  extends Optional<
    UserPaymentMethodAttributes,
    'id' | 'isDefault' | 'createdAt' | 'updatedAt'
  > {}

export type UserPaymentMethodUpdateAttributes = Partial<UserPaymentMethodCreationAttributes>;
