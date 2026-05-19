import { Optional } from 'sequelize';

export interface CarTypeAttributes {
  id: number;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CarTypeCreationAttributes extends Optional<
  CarTypeAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type CarTypeUpdateAttributes = Partial<CarTypeCreationAttributes>;
