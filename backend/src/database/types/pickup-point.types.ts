import { Optional } from 'sequelize';

export interface PickupPointAttributes {
  id: number;
  name: string;
  address: string;
  phone: string;
  isSalon: boolean;
  companyId?: number;
  cityId?: number;
  mapLocation?: string;
  viewsCount?: number;
  createDate: Date;
  updatedDate: Date;
}

export interface PickupPointCreationAttributes
  extends Optional<PickupPointAttributes, 'id' | 'name' | 'companyId' | 'cityId' | 'mapLocation' | 'viewsCount' | 'createDate' | 'updatedDate'> {}

export type PickupPointUpdateAttributes = Partial<PickupPointCreationAttributes>;
