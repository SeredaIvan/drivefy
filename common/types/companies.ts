import { IPickupPoint } from './locations';

export interface ICompany {
  id: number;
  name: string;
  address: string;
  phone: string;
  email?: string;
  logoUrl?: string;
  carsCount?: number;
  pickupPoints?: IPickupPoint[];
}
