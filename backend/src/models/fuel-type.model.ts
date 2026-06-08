import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { FuelTypeAttributes, FuelTypeCreationAttributes } from '../database/types/fuel-type.types';
import { Car } from './car.model';

@Table({ tableName: 'fuel_types' })
export class FuelType
  extends Model<FuelTypeAttributes, FuelTypeCreationAttributes>
  implements FuelTypeAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  name: string;

  @HasMany(() => Car)
  cars: Car[];
}
