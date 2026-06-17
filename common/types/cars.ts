import { CarStatus } from '@common/enums';
import { IPickupPoint } from './locations';

export interface IFuelType {
  id: number;
  name: string;
}

export interface ITransmissionType {
  id: number;
  name: string;
  parentId?: number | null;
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

export interface IMaintenanceRecord {
  id: number;
  carId: string;
  dateStart: string;
  dateEnd: string;
  description: string;
  cost: string;
  createdAt: string;
  updatedAt: string;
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
  manualConfirmation?: boolean;
  averageRating?: number | null;

  carBrand?: ICarBrand;
  carModel?: ICarModel;
  type?: ICarType;
  pickupPoint?: IPickupPoint;
  fuelType?: IFuelType;
  transmissionType?: ITransmissionType;
  maintenanceRecords?: IMaintenanceRecord[];

  imageUrl?: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
}
