export interface FavoriteAttributes {
  userId: number;
  carId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type FavoriteCreationAttributes = FavoriteAttributes;
