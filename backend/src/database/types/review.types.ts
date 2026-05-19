import { Optional } from 'sequelize';

export interface ReviewAttributes {
  id: number;
  createdBy: number;
  carId: string;
  rentalId?: number;
  rating: number;
  comment?: string;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ReviewCreationAttributes extends Optional<
  ReviewAttributes,
  'id' | 'rentalId' | 'comment' | 'createdAt' | 'updatedAt'
> {}

export type ReviewUpdateAttributes = Partial<ReviewCreationAttributes>;
