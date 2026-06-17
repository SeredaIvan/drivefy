import { UserRole } from '@common/enums';
import { Optional } from 'sequelize';

export interface UserAttributes {
  id: number;
  name: string;
  surname: string;
  email: string;
  phone: string;
  role: UserRole;
  salonId?: number;
  companyId?: number;
  driverLicenceNumber?: string;
  createDate: Date;
  updatedDate: Date;
  password?: string;
  stripeCustomerId?: string;
  avatarUrl?: string;
}

export interface UserCreationAttributes extends Optional<
  UserAttributes,
  | 'id'
  | 'createDate'
  | 'updatedDate'
  | 'salonId'
  | 'driverLicenceNumber'
  | 'password'
  | 'stripeCustomerId'
  | 'name'
  | 'surname'
  | 'phone'
  | 'role'
> {}

export type UserUpdateAttributes = Partial<UserCreationAttributes>;
