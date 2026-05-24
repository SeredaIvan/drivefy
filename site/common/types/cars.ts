export enum CarStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable',
}
import { IPickupPoint } from './locations';

export interface ICarBrand {
  id: number;
  name: string;
}

export interface ICarModel {
  id: number;
  name: string;
  brandId: number;
  brand?: ICarBrand;
}

export interface ICarType {
  id: number;
  name: string;
  pricePerDay: number;
}

export interface ICar {
  id: number;
  licensePlate: string;
  year: number;
  color: string;
  status: CarStatus;
  engineCapacity: string;
  modelId: number;
  model?: ICarModel;
  typeId: number;
  type?: ICarType;
  pickupPointId: number;
  pickupPoint?: IPickupPoint;
  imageUrl?: string;
}
