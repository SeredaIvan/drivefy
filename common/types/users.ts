import { UserRole } from '@common/enums';

export interface IUser {
  id: number;
  email: string;
  name: string;
  surname: string;
  role: UserRole;
  phone: string;
  companyId?: number;
  avatarUrl?: string;
}

export interface IEmployee extends IUser {
  salonId?: number;
  pickupPointId?: number;
}
