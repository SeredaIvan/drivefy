import { ICity } from './cities';

export interface IPickupPoint {
  id: number;
  name: string;
  address: string;
  cityId: number;
  city?: ICity;
}
