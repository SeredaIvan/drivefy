import { ICity } from './cities';

export interface IPickupPoint {
  id: number;
  name: string;
  address: string;
  phone: string;
  mapLocation?: string;
  cityId: number;
  city?: ICity;
}
