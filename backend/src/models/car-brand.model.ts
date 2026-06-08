import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { CarBrandAttributes, CarBrandCreationAttributes } from '../database/types/car-brand.types';
import { CarModel } from './car-model.model';
import { Car } from './car.model';

@Table({ tableName: 'car_brands' })
export class CarBrand
  extends Model<CarBrandAttributes, CarBrandCreationAttributes>
  implements CarBrandAttributes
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
    unique: true,
  })
  name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  logoUrl: string;

  @HasMany(() => CarModel)
  models: CarModel[];

  @HasMany(() => Car)
  cars: Car[];
}
