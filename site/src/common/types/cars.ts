import { IPickupPoint } from './locations';

export enum CarStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable',
}

export interface IFuelType {
  id: number;
  name: string;
}

export interface ITransmissionType {
  id: number;
  name: string;
  parentId?: number | null;
  children?: ITransmissionType[];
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
  fuelTypeId: number;
  transmissionTypeId: number;
  dailyPrice: string;
  viewsCount: number;
  ordersCount: number;
  seatsCount: number;
  color?: string;
  brandId: number;
  modelId: number;
  typeId: number;
  pickupPointId: number;
  companyId: number;
  insuranceId?: number;
  mileage?: number;
  nextMaintenanceMileage?: number;
  nextMaintenanceDate?: string;
  insuranceCompanyName?: string;
  insurancePolicyNumber?: string;
  insuranceExpiryDate?: string;
  
  // Associations
  carBrand?: ICarBrand;
  carModel?: ICarModel;
  type?: ICarType;
  pickupPoint?: IPickupPoint;
  fuelType?: IFuelType;
  transmissionType?: ITransmissionType;
  
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}
