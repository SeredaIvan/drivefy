import { Optional } from 'sequelize';
import { UserRole } from '../../enums/user-role.enum';

export interface UserAttributes {
  id: number;
  name: string;
  surname: string;
  email: string;
  phone: string;
  role: UserRole;
  salonId?: number;
  driverLicenceNumber?: string;
  createDate: Date;
  updatedDate: Date;
  password?: string;
}

export interface UserCreationAttributes
  extends Optional<
    UserAttributes,
    | 'id'
    | 'createDate'
    | 'updatedDate'
    | 'salonId'
    | 'driverLicenceNumber'
    | 'password'
    | 'name'
    | 'surname'
    | 'phone'
    | 'role'
  > {}

export type UserUpdateAttributes = Partial<UserCreationAttributes>;
