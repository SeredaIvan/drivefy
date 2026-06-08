import { Optional } from 'sequelize';

export interface CarBrandAttributes {
  id: number;
  name: string;
  logoUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CarBrandCreationAttributes extends Optional<
  CarBrandAttributes,
  'id' | 'logoUrl' | 'createdAt' | 'updatedAt'
> {}

export type CarBrandUpdateAttributes = Partial<CarBrandCreationAttributes>;
