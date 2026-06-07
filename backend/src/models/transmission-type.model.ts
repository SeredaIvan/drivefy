import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import {
  TransmissionTypeAttributes,
  TransmissionTypeCreationAttributes,
} from '../database/types/transmission-type.types';
import { Car } from './car.model';

@Table({ tableName: 'transmission_types' })
export class TransmissionType
  extends Model<TransmissionTypeAttributes, TransmissionTypeCreationAttributes>
  implements TransmissionTypeAttributes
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
