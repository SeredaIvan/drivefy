import { RentalStatus, FineHistoryAction } from '@common/enums';
import { IUser } from './users';
import { ICar } from './cars';

export interface IFine {
  id: number;
  rentalId: number;
  description: string;
  amount: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IFineHistory {
  id: number;
  fineId?: number;
  rentalId: number;
  action: FineHistoryAction | string;
  changes?: Record<string, { before?: unknown; after?: unknown }>;
  changedById?: number;
  changedBy?: IUser;
  createdAt: string;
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
  needsConfirmation?: boolean;
  isConfirmed?: boolean;
  issuedAt?: string;
  returnedAt?: string;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;

  client?: IUser;
  car?: ICar;
  employee?: IUser;
  fines?: IFine[];
}
