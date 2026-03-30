import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { User } from './user.model';
import { Car } from './car.model';
import { Employee } from './employee.model';
import { PickupPointAttributes, PickupPointCreationAttributes } from '../database/types/pickup-point.types';

@Table({ tableName: 'pickup_points', timestamps: false })
export class PickupPoint extends Model<PickupPointAttributes, PickupPointCreationAttributes> implements PickupPointAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  address: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isSalon: boolean;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  companyId: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  cityId: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  mapLocation: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 0,
  })
  viewsCount: number;

  @Column({
    type: DataType.DATE,
    field: 'createDate',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  createDate: Date;

  @Column({
    type: DataType.DATE,
    field: 'updatedDate',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updatedDate: Date;

  @HasMany(() => User)
  users: User[];

  @HasMany(() => Car)
  cars: Car[];

  @HasMany(() => Employee)
  employees: Employee[];
}
