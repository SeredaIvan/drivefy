import { Optional } from 'sequelize';

export interface CityAttributes {
  id: number;
  name: string;
  viewsCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CityCreationAttributes extends Optional<
  CityAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type CityUpdateAttributes = Partial<CityCreationAttributes>;
