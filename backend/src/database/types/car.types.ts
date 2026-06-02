import { Optional } from 'sequelize';
import { CarStatus, FuelType, TransmissionType } from '@common/types';

export interface CarAttributes {
  id: string;
  brandId: number;
  modelId: number;
  companyId: number;
  insuranceId?: number;
  year: number;
  licensePlate: string;
  typeId: number;
  pickupPointId: number;
  dailyPrice: string;
  status: CarStatus;
  engineCapacity: number;
  fuelType: FuelType;
  transmissionType: TransmissionType;
  viewsCount: number;
  mileage?: number;
  nextMaintenanceMileage?: number;
  nextMaintenanceDate?: Date;
  insuranceCompanyName?: string;
  insurancePolicyNumber?: string;
  insuranceExpiryDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CarCreationAttributes extends Optional<
  CarAttributes,
  'id' | 'viewsCount' | 'createdAt' | 'updatedAt'
> {}

export type CarUpdateAttributes = Partial<CarCreationAttributes>;
