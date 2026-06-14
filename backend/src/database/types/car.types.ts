import { CarStatus } from '@common/enums';
import { Optional } from 'sequelize';

import { FuelTypeAttributes } from './fuel-type.types';
import { TransmissionTypeAttributes } from './transmission-type.types';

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
  fuelTypeId: number;
  transmissionTypeId: number;
  viewsCount: number;
  ordersCount: number;
  seatsCount: number;
  color?: string;
  mileage?: number;
  nextMaintenanceMileage?: number;
  nextMaintenanceDate?: Date;
  insuranceCompanyName?: string;
  insurancePolicyNumber?: string;
  insuranceExpiryDate?: Date;
  manualConfirmation?: boolean;
  imageUrl?: string;
  images?: string[];
  averageRating?: number | null;
  createdAt?: Date;
  updatedAt?: Date;

  // Associations
  fuelType?: FuelTypeAttributes;
  transmissionType?: TransmissionTypeAttributes;
}

export interface CarCreationAttributes extends Optional<
  CarAttributes,
  'id' | 'viewsCount' | 'ordersCount' | 'seatsCount' | 'averageRating' | 'createdAt' | 'updatedAt'
> {}

export type CarUpdateAttributes = Partial<CarCreationAttributes>;
