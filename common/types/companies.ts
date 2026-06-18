import { IPickupPoint } from './locations';
import { PayoutMethod } from '../enums';

export interface ICompany {
  id: number;
  name: string;
  address: string;
  phone: string;
  email?: string;
  logoUrl?: string;
  /** Manual-payout details — only returned for the company owner (`/companies/my`). */
  payoutMethod?: PayoutMethod;
  payoutCardNumber?: string;
  payoutIban?: string;
  payoutCardHolder?: string;
  carsCount?: number;
  pickupPoints?: IPickupPoint[];
}
