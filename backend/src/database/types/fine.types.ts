import { Optional } from 'sequelize';

export interface FineAttributes {
  id: number;
  rentalId: number;
  description: string;
  amount: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FineCreationAttributes extends Optional<
  FineAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type FineUpdateAttributes = Partial<FineCreationAttributes>;
