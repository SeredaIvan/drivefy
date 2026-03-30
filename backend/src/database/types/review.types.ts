import { Optional } from 'sequelize';

export interface ReviewAttributes {
  id: number;
  clientId: number;
  carId: string;
  rating: number;
  comment?: string;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ReviewCreationAttributes
  extends Optional<ReviewAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type ReviewUpdateAttributes = Partial<ReviewCreationAttributes>;
