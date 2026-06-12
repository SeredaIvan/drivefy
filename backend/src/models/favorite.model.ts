import { Table, Column, Model, DataType, ForeignKey } from 'sequelize-typescript';
import { User } from './user.model';
import { Car } from './car.model';
import { FavoriteAttributes, FavoriteCreationAttributes } from '../database/types/favorite.types';

@Table({ tableName: 'favorites', timestamps: true })
export class Favorite
  extends Model<FavoriteAttributes, FavoriteCreationAttributes>
  implements FavoriteAttributes
{
  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
  })
  userId: number;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    primaryKey: true,
  })
  carId: string;
}
