import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { CityAttributes, CityCreationAttributes } from '../database/types/city.types';
import { PickupPoint } from './pickup-point.model';

@Table({ tableName: 'cities' })
export class City extends Model<CityAttributes, CityCreationAttributes> implements CityAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
  })
  name: string;

  @HasMany(() => PickupPoint)
  pickupPoints: PickupPoint[];
}
