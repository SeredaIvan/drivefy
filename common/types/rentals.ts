import { RentalStatus } from '@common/enums';
import { IUser } from './users';
import { ICar } from './cars';

export interface IRental {
  id: number;
  clientId: number;
  carId: string;
  employeeId?: number;
  start_date: string;
  end_date: string;
  total_amount: string;
  status: RentalStatus | string;
  isPaid: boolean;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;

  client?: IUser;
  car?: ICar;
  employee?: IUser;
}
