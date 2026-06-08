import { IUser } from './users';
import { ICar } from './cars';

export enum RentalStatus {
  PENDING = 'Pending',
  ACTIVE = 'Active',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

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
  createdAt: string;
  updatedAt: string;
  
  // Associations (optional, for frontend usage)
  client?: IUser;
  car?: ICar;
  employee?: IUser;
}
