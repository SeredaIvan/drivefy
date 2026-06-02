import { IPickupPoint } from './locations';

export enum CarStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable',
}

export enum FuelType {
  PETROL = 'petrol',
  DIESEL = 'diesel',
  ELECTRIC = 'electric',
  HYBRID = 'hybrid',
  GAS = 'gas',
}

export enum TransmissionType {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
  CVT = 'cvt',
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
  fuelType: FuelType;
  transmissionType: TransmissionType;
  dailyPrice: string;
  viewsCount: number;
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
  
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}
