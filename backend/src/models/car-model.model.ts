import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { CarModelAttributes, CarModelCreationAttributes } from '../database/types/car-model.types';
import { CarBrand } from './car-brand.model';
import { Car } from './car.model';

@Table({ tableName: 'car_models' })
export class CarModel
  extends Model<CarModelAttributes, CarModelCreationAttributes>
  implements CarModelAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;

  @ForeignKey(() => CarBrand)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  brandId: number;

  @BelongsTo(() => CarBrand)
  brand: CarBrand;

  @HasMany(() => Car)
  cars: Car[];
}
