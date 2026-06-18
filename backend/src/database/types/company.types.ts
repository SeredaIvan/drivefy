import { Optional } from 'sequelize';
import { PayoutMethod } from '@common/enums';

export interface CompanyAttributes {
  id: number;
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  payoutMethod?: PayoutMethod;
  payoutCardNumber?: string;
  payoutIban?: string;
  payoutCardHolder?: string;
  carsCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CompanyCreationAttributes extends Optional<
  CompanyAttributes,
  | 'id'
  | 'logoUrl'
  | 'address'
  | 'phone'
  | 'email'
  | 'payoutMethod'
  | 'payoutCardNumber'
  | 'payoutIban'
  | 'payoutCardHolder'
  | 'createdAt'
  | 'updatedAt'
> {}

export type CompanyUpdateAttributes = Partial<CompanyCreationAttributes>;
