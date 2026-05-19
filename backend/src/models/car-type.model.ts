import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { Car } from './car.model';
import { CarTypeAttributes, CarTypeCreationAttributes } from '../database/types/car-type.types';

@Table({ tableName: 'car_types' })
export class CarType
  extends Model<CarTypeAttributes, CarTypeCreationAttributes>
  implements CarTypeAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(50),
    unique: true,
    allowNull: false,
  })
  name: string;

  @HasMany(() => Car)
  cars: Car[];
}
