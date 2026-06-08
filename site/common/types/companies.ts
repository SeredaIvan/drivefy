import { IPickupPoint } from './locations';

export interface ICompany {
  id: number;
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  carsCount?: number;
  pickupPoints?: IPickupPoint[];
}
