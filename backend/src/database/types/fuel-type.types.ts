import { Optional } from 'sequelize';

export interface FuelTypeAttributes {
  id: number;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FuelTypeCreationAttributes extends Optional<
  FuelTypeAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}
