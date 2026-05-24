import { IPickupPoint } from './locations';

export enum CarStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable',
}

export interface ICarBrand {
  id: number;
  name: string;
  logoUrl?: string | null;
}

export interface ICarModel {
  id: number;
  name: string;
  brandId: number;
}

export interface ICarType {
  id: number;
  name: string;
}

export interface ICar {
  id: string;
  licensePlate: string;
  year: number;
  status: CarStatus;
  engineCapacity: string;
  dailyPrice: string;
  viewsCount: number;
  brandId: number;
  modelId: number;
  typeId: number;
  pickupPointId: number;
  companyId: number;
  insuranceId: number;
  
  // Associations
  carBrand?: ICarBrand;
  carModel?: ICarModel;
  type?: ICarType;
  pickupPoint?: IPickupPoint;
  
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}
