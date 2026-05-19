import { Optional } from 'sequelize';

export interface CarModelAttributes {
  id: number;
  name: string;
  brandId: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CarModelCreationAttributes extends Optional<
  CarModelAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type CarModelUpdateAttributes = Partial<CarModelCreationAttributes>;
